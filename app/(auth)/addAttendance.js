import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import Checkbox from 'expo-checkbox';
// New, correct way
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, FlatList, Modal, Platform, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Path, Svg } from 'react-native-svg';
import { useSelector } from 'react-redux';

import AttendanceService from '../../src/services/AttendanceService';
import AttendanceTypeService from '../../src/services/AttendanceTypeService';
import EmployeeService from '../../src/services/EmployeeService';
import EmployeeTypeService from '../../src/services/EmployeeTypeService';

// --- SVG Icon Components ---
const BackIcon = () => (
    <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <Path d="M15 19.9201L8.47997 13.4001C7.70997 12.6301 7.70997 11.3701 8.47997 10.6001L15 4.08008" stroke="#FFFFFF" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
);

// This utility function can remain outside the component as it's pure.
const toServerFormat = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${day}-${month}-${year}`;
};

// --- Custom Alert Component ---
const CustomAlert = ({ visible, title, message, type, onConfirm, onClose }) => {
    if (!visible) return null;
    const isConfirm = type === 'confirm';
    return (
        <Modal transparent={true} animationType="fade" visible={visible}>
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <View style={{ width: '92%', maxWidth: 400, backgroundColor: 'white', borderRadius: 12, padding: 18, shadowColor: '#000', shadowOpacity: 0.1 }}>
                    <Text style={{ fontSize: 18, fontWeight: '700', color: '#1F2937', marginBottom: 8 }}>{title}</Text>
                    <Text style={{ fontSize: 14, color: '#4B5563', marginBottom: 16 }}>{message}</Text>
                    <View style={{ flexDirection: 'row', justifyContent: isConfirm ? 'space-between' : 'flex-end' }}>
                        {isConfirm && (
                            <TouchableOpacity onPress={onClose} style={{ backgroundColor: '#E5E7EB', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 }}>
                                <Text style={{ color: '#1F2937', fontWeight: '700' }}>Cancel</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity onPress={onConfirm} style={{ backgroundColor: isConfirm ? '#EF4444' : '#3B82F6', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 }}>
                            <Text style={{ color: 'white', fontWeight: '700' }}>{isConfirm ? 'Delete' : 'OK'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

// --- Row Component (to allow hooks and prevent errors) ---
const EmployeeRow = React.memo(({ item, attendanceTypes, handleSelectEmployee, handleAttendanceTypeChange, handleDeleteAttendance, scrollX }) => {
    const newAttTypeName = item.newAttendanceTypeId ? (attendanceTypes.find(t => t.atId === item.newAttendanceTypeId)?.atName || '') : '';
    const rowScrollRef = useRef(null);
    const isDraggingRef = useRef(false);

    // When scrollX changes (from header or other row), update this row's scroll position
    useEffect(() => {
        const id = scrollX.addListener(({ value }) => {
            // only update if this row is not currently being dragged
            if (!isDraggingRef.current) {
                rowScrollRef.current?.scrollTo({ x: value, animated: false });
            }
        });
        return () => {
            scrollX.removeListener(id);
        };
    }, [scrollX]);

    return (
        <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}>
            {/* Fixed Employee Name column */}
            <View style={{ width: 120, paddingHorizontal: 12, paddingVertical: 8, justifyContent: 'center', backgroundColor: 'white', borderRightWidth: 1, borderRightColor: '#E5E7EB' }}>
                <Text style={{ color: '#1F2937', fontWeight: '600' }}>{item.empName}</Text>
            </View>

            {/* Scrollable right area (NEW: Animated.ScrollView enabled for user drag) */}
            <Animated.ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                ref={rowScrollRef}
                scrollEventThrottle={16}
                onScrollBeginDrag={() => { isDraggingRef.current = true; }}
                onScrollEndDrag={() => { isDraggingRef.current = false; }}
                onMomentumScrollBegin={() => { isDraggingRef.current = true; }}
                onMomentumScrollEnd={() => { isDraggingRef.current = false; }}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                    { useNativeDriver: false }
                )}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', minHeight: 60 }}>
                    <View style={{ width: 60, paddingHorizontal: 8, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' }}>
                        <Checkbox value={item.selected} onValueChange={() => handleSelectEmployee(item.empId)} />
                    </View>
                    <View style={{ width: 140, paddingVertical: 4, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' }}>
                        {item.selected ? (
                            <Text style={{ fontSize: 14, fontWeight: '700', color: '#2563EB' }}>{newAttTypeName}</Text>
                        ) : (
                            <View style={{ borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 6, backgroundColor: 'white', width: '100%' }}>
                                <Picker selectedValue={item.newAttendanceTypeId} onValueChange={(value) => handleAttendanceTypeChange(item.empId, value)}>
                                    <Picker.Item label="Select Type" value="" style={{fontSize: 14}}/>
                                    {attendanceTypes.map(type => <Picker.Item key={type.atId} label={type.atName} value={type.atId} style={{fontSize: 14}}/>)}
                                </Picker>
                            </View>
                        )}
                    </View>
                    <View style={{ width: 140, paddingHorizontal: 8, paddingVertical: 8, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
                        {item.existingAttendances.map(att => (
                            <TouchableOpacity key={att.adId} onPress={() => handleDeleteAttendance(att.adId, item.empId)} style={{ margin: 4, flexDirection: 'row', alignItems: 'center', backgroundColor: '#E5E7EB', borderRadius: 8, paddingLeft: 12, paddingRight: 8, paddingVertical: 6 }}>
                                <Text style={{ fontSize: 14, fontWeight: '700', color: '#374151' }}>{att.adType.atShortName || att.adType.atName}</Text>
                                <Text style={{ marginLeft: 6, fontSize: 12, fontWeight: '700', color: '#6B7280' }}>✕</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                    <Text style={{ width: 90, paddingHorizontal: 8, paddingVertical: 8, color: '#374151', textAlign: 'right' }}>{item.newAmount.toFixed(2)}</Text>
                    <Text style={{ width: 90, paddingHorizontal: 8, paddingVertical: 8, color: '#111827', fontWeight: '700', textAlign: 'right' }}>{item.totalAmount.toFixed(2)}</Text>
                </View>
            </Animated.ScrollView>
        </View>
    );
});

const AddAttendanceScreen = () => {
    const router = useRouter();
    const { cpId, yrId } = useSelector((state) => state.companyYear);
    const insets = useSafeAreaInsets();

    const headerScrollRef = useRef(null); // header scroll (animated)
    const scrollX = useRef(new Animated.Value(0)).current;
    const headerIsDragging = useRef(false);

    const [employeeTypes, setEmployeeTypes] = useState([]);
    const [attendanceTypes, setAttendanceTypes] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [initialEmployees, setInitialEmployees] = useState([]);
    const [dayTotalAmount, setDayTotalAmount] = useState(0);

    const [selectedDate, setSelectedDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedEmpTypeId, setSelectedEmpTypeId] = useState('');
    const [globalAttTypeId, setGlobalAttTypeId] = useState('');

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectAll, setSelectAll] = useState(false);
    
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertConfig, setAlertConfig] = useState({ title: '', message: '', type: 'info', onConfirm: () => {} });

    const showAlert = (title, message, type = 'info', onConfirm = () => {}) => {
        setAlertConfig({ title, message, type, onConfirm });
        setAlertVisible(true);
    };

    const parseDateFromServer = (dateString) => {
        if (!dateString) return null;
        if (dateString.includes('T')) return new Date(dateString);
        
        const parts = dateString.split('-');
        if (parts.length === 3) {
            return new Date(parts[2], parts[1] - 1, parts[0]);
        }
        return new Date(dateString);
    };

    const getLatestAmountHistory = (atId) => {
        const selectedType = attendanceTypes.find(type => type.atId === parseInt(atId));
        if (!selectedType || !selectedType.atAmountDateHistory || selectedType.atAmountDateHistory.length === 0) return null;
        
        return selectedType.atAmountDateHistory.reduce((latest, current) => {
            const latestDate = parseDateFromServer(latest.ahEffectiveDate);
            const currentDate = parseDateFromServer(current.ahEffectiveDate);
            return currentDate > latestDate ? current : latest;
        });
    };

    const getAmountForType = (atId) => {
        const latestHistory = getLatestAmountHistory(atId);
        return latestHistory?.ahAmount ?? 0;
    };

    const calculateTotalAmount = (existingAttendances, newAmount) => {
        const existingTotal = existingAttendances.reduce((sum, att) => {
            const amountForExistingType = getAmountForType(att.adType.atId);
            return sum + amountForExistingType;
        }, 0);
        return existingTotal + newAmount;
    };

    const fetchBaseData = useCallback(async () => {
        if (!cpId) return;
        try {
            const [empTypeRes, attTypeRes] = await Promise.all([
                EmployeeTypeService.getAllEmployeeTypes(),
                AttendanceTypeService.getAllAttendanceTypesByCompanyId(cpId),
            ]);
            setEmployeeTypes(empTypeRes.data || []);
            setAttendanceTypes(attTypeRes.data || []);
        } catch (error) {
            showAlert("Error", "Failed to load initial data.", 'error');
        }
    }, [cpId]);

    const fetchEmployeesAndAttendance = useCallback(async () => {
        if (!cpId || !selectedDate) return;
        setIsLoading(true);
        try {
            const empRes = await EmployeeService.getAllEmployeesByCompanyIdAndEmployeeTypeId(cpId, selectedEmpTypeId);
            const existingAttRes = await AttendanceService.getByAdSelectionDate(toServerFormat(selectedDate), cpId, yrId);
            const existingAttendances = existingAttRes.data || [];

            const processedEmployees = (empRes.data || []).map(emp => {
                const empAttendances = existingAttendances.filter(att => att.adEmployees?.empId === emp.empId);
                const totalAmount = calculateTotalAmount(empAttendances, 0);
                return {
                    ...emp,
                    selected: false,
                    newAttendanceTypeId: '',
                    newAmount: 0,
                    totalAmount: totalAmount,
                    existingAttendances: empAttendances,
                };
            });
            setEmployees(processedEmployees);
            setInitialEmployees(JSON.parse(JSON.stringify(processedEmployees)));
        } catch (error) {
            showAlert("Error", "Failed to fetch employees for the selected date.", 'error');
            setEmployees([]);
        } finally {
            setIsLoading(false);
        }
    }, [cpId, yrId, selectedDate, selectedEmpTypeId, attendanceTypes]);

    useEffect(() => {
        fetchBaseData();
    }, [fetchBaseData]);

    useEffect(() => {
        if (attendanceTypes.length > 0) {
            fetchEmployeesAndAttendance();
        }
    }, [attendanceTypes, fetchEmployeesAndAttendance]);
    
    const isInitialMount = useRef(true);
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        if (selectAll) {
            handleSelectAll(true);
        } else {
            setEmployees(prevEmployees => 
                prevEmployees.map(emp => {
                    if (emp.selected) {
                        const isDuplicate = emp.existingAttendances.some(att => att.adType.atId === globalAttTypeId);
                        if (isDuplicate || !globalAttTypeId) {
                            return {
                                ...emp,
                                selected: false,
                                newAttendanceTypeId: '',
                                newAmount: 0,
                                totalAmount: calculateTotalAmount(emp.existingAttendances, 0)
                            };
                        } else {
                            const newAmount = getAmountForType(globalAttTypeId);
                            return {
                                ...emp,
                                newAttendanceTypeId: globalAttTypeId,
                                newAmount: newAmount,
                                totalAmount: calculateTotalAmount(emp.existingAttendances, newAmount)
                            };
                        }
                    }
                    return emp;
                })
            );
        }
    }, [globalAttTypeId]);

    useEffect(() => {
        const total = employees.reduce((sum, emp) => sum + emp.totalAmount, 0);
        setDayTotalAmount(total);
    }, [employees]);


    const onDateChange = (event, date) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (date) setSelectedDate(date);
    };

    const handleSelectEmployee = (empId) => {
        const employee = employees.find(emp => emp.empId === empId);
        if (!employee) return;

        if (!employee.selected && globalAttTypeId) {
            const isDuplicate = employee.existingAttendances.some(att => att.adType.atId === globalAttTypeId);
            if (isDuplicate) {
                showAlert("Duplicate Entry", `${employee.empName} already has this attendance type for the selected date.`, 'error');
                return;
            }
        }

        setEmployees(prev => prev.map(emp => {
            if (emp.empId === empId) {
                const newSelected = !emp.selected;
                const newAttendanceTypeId = newSelected ? globalAttTypeId : '';
                const newAmount = newAttendanceTypeId ? getAmountForType(newAttendanceTypeId) : 0;
                return {
                    ...emp,
                    selected: newSelected,
                    newAttendanceTypeId,
                    newAmount,
                    totalAmount: calculateTotalAmount(emp.existingAttendances, newAmount),
                };
            }
            return emp;
        }));
        setSelectAll(false);
    };

    const handleSelectAll = (newValue) => {
        if (newValue && !globalAttTypeId) {
            showAlert("Action Required", "Please select a 'Global Attendance Type' before using 'Select All'.", 'info');
            return;
        }

        setSelectAll(newValue);

        const amountToApply = newValue ? getAmountForType(globalAttTypeId) : 0;

        setEmployees(emps => emps.map(emp => {
            let isSelected = false;
            let attendanceTypeIdToSet = '';
            let newAmountToSet = 0;

            if (newValue) {
                const isDuplicate = emp.existingAttendances.some(att => att.adType.atId === globalAttTypeId);
                if (!isDuplicate) {
                    isSelected = true;
                    attendanceTypeIdToSet = globalAttTypeId;
                    newAmountToSet = amountToApply;
                }
            }

            return {
                ...emp,
                selected: isSelected,
                newAttendanceTypeId: attendanceTypeIdToSet,
                newAmount: newAmountToSet,
                totalAmount: calculateTotalAmount(emp.existingAttendances, newAmountToSet),
            };
        }));
    };

    const handleAttendanceTypeChange = (empId, atId) => {
        const employee = employees.find(emp => emp.empId === empId);
        if (!employee) return;

        if (atId) {
            const isDuplicate = employee.existingAttendances.some(att => att.adType.atId === atId);
            if (isDuplicate) {
                showAlert("Duplicate Entry", `${employee.empName} already has this attendance type for the selected date.`, 'error');
                setEmployees([...employees]);
                return;
            }
        }

        setEmployees(prev => prev.map(emp => {
            if (emp.empId === empId) {
                const newAmount = atId ? getAmountForType(atId) : 0;
                return {
                    ...emp,
                    selected: !!atId,
                    newAttendanceTypeId: atId,
                    newAmount,
                    totalAmount: calculateTotalAmount(emp.existingAttendances, newAmount),
                };
            }
            return emp;
        }));
    };

    const handleDeleteAttendance = (adId, empId) => {
        showAlert(
            "Confirm Deletion",
            "Are you sure you want to delete this attendance record?",
            'confirm',
            async () => {
                try {
                    await AttendanceService.deleteAttendanceById(adId);
                    setEmployees(prev => prev.map(emp => {
                        if (emp.empId === empId) {
                            const updatedAttendances = emp.existingAttendances.filter(att => att.adId !== adId);
                            return {
                                ...emp,
                                existingAttendances: updatedAttendances,
                                totalAmount: calculateTotalAmount(updatedAttendances, emp.newAmount),
                            };
                        }
                        return emp;
                    }));
                    showAlert("Success", "Attendance has been deleted.", 'success');
                } catch (error) {
                    showAlert("Error", "Failed to delete attendance.", 'error');
                }
            }
        );
    };

    const handleReset = () => {
        setGlobalAttTypeId('');
        setSelectAll(false);
        setEmployees(JSON.parse(JSON.stringify(initialEmployees)));
    };

    const handleSubmit = async () => {
        const payload = employees
            .filter(emp => emp.selected && emp.newAttendanceTypeId)
            .map(emp => {
                const latestAmountHistory = getLatestAmountHistory(emp.newAttendanceTypeId);
                const amountData = latestAmountHistory ? { adAmount: { ahId: latestAmountHistory.ahId } } : {};
                return {
                    adEmployees: { empId: emp.empId },
                    adEmployeeType: { etId: emp.empEmployeeType.etId },
                    adType: { atId: emp.newAttendanceTypeId },
                    adSelectionDate: toServerFormat(selectedDate),
                    adCompany: { cpId },
                    adYear: { yrId },
                    ...amountData
                };
            });

        if (payload.length === 0) {
            return showAlert("Validation Error", "Please select at least one employee and assign a new attendance type.", 'error');
        }
        
        setIsSubmitting(true);
        try {
            await AttendanceService.createAttendances(payload);
            showAlert("Success", "Attendance submitted successfully.", 'success', () => {
                setGlobalAttTypeId('');
                setSelectAll(false);
                fetchEmployeesAndAttendance();
            });
        } catch (error) {
            showAlert("Submission Failed", "Could not submit attendance. Please try again.", 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Sync header position with scrollX (when other row triggers scrollX)
    useEffect(() => {
        const id = scrollX.addListener(({ value }) => {
            if (!headerIsDragging.current) {
                headerScrollRef.current?.scrollTo({ x: value, animated: false });
            }
        });
        return () => scrollX.removeListener(id);
    }, [scrollX]);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F3F4F6' }}>
            <CustomAlert
                visible={alertVisible}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onClose={() => setAlertVisible(false)}
                onConfirm={() => {
                    setAlertVisible(false);
                    if (alertConfig.onConfirm) {
                        alertConfig.onConfirm();
                    }
                }}
            />
            <View style={{ flex: 1 }}>
                {/* Header */}
                <View style={{ paddingTop: insets.top, backgroundColor: '#2563EB', shadowColor: '#000', shadowOpacity: 0.1 }}>
                    <View style={{ padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <TouchableOpacity onPress={() => router.back()} style={{ padding: 8 }}>
                            <BackIcon />
                        </TouchableOpacity>
                        <Text style={{ fontSize: 18, fontWeight: '700', color: '#FFFFFF' }}>
                            Daily Attendance
                        </Text>
                        <View style={{ width: 32 }} /> 
                    </View>
                </View>

                <FlatList
                    ListHeaderComponent={
                        <View>
                            <View style={{ margin: 16, backgroundColor: 'white', borderRadius: 12, shadowColor: '#000', shadowOpacity: 0.04 }}>
                                <View style={{ padding: 16 }}>
                                    {/* Controls */}
                                    <View style={{ marginBottom: 12 }}>
                                        <Text style={{ fontSize: 12, fontWeight: '600', color: '#6B7280', marginLeft: 4, marginBottom: 6 }}>Selection Date</Text>
                                        <TouchableOpacity onPress={() => setShowDatePicker(true)} style={{ backgroundColor: 'white', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#D1D5DB' }}>
                                            <Text style={{ textAlign: 'center', color: '#2563EB', fontWeight: '700' }}>{selectedDate.toLocaleDateString()}</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <View style={{ marginBottom: 12 }}>
                                        <Text style={{ fontSize: 12, fontWeight: '600', color: '#6B7280', marginLeft: 4, marginBottom: 6 }}>Employee Type</Text>
                                        <View style={{ borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, backgroundColor: 'white' }}>
                                            <Picker selectedValue={selectedEmpTypeId} onValueChange={setSelectedEmpTypeId}>
                                                <Picker.Item label="All Types" value="" />
                                                {employeeTypes.map(type => <Picker.Item key={type.etId} label={type.etName} value={type.etId} />)}
                                            </Picker>
                                        </View>
                                    </View>
                                    <View style={{ marginBottom: 4 }}>
                                        <Text style={{ fontSize: 12, fontWeight: '600', color: '#6B7280', marginLeft: 4, marginBottom: 6 }}>Global Attendance Type</Text>
                                        <View style={{ borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, backgroundColor: 'white' }}>
                                            <Picker selectedValue={globalAttTypeId} onValueChange={setGlobalAttTypeId}>
                                                <Picker.Item label="-- Select to Apply --" value="" />
                                                {attendanceTypes.map(type => <Picker.Item key={type.atId} label={type.atName} value={type.atId} />)}
                                            </Picker>
                                        </View>
                                    </View>
                                    {showDatePicker && (<DateTimePicker value={selectedDate} mode="date" display="default" onChange={onDateChange} />)}
                                </View>
                            </View>
                            {isLoading ? <ActivityIndicator size="large" style={{ marginVertical: 40 }} /> : (
                                <View>
                                    <View style={{ flexDirection: 'row', backgroundColor: '#F9FAFB', borderBottomWidth: 2, borderBottomColor: '#D1D5DB', zIndex: 10 }}>
                                        <Text style={{ width: 120, paddingHorizontal: 12, paddingVertical: 12, fontSize: 13, color: '#6B7280', fontWeight: '700', alignSelf: 'center' }}>Employee Name</Text>

                                        {/* Header scroll area (Animated.ScrollView). Dragging header will sync rows */}
                                        <Animated.ScrollView
                                            horizontal
                                            showsHorizontalScrollIndicator={false}
                                            ref={headerScrollRef}
                                            scrollEventThrottle={16}
                                            onScrollBeginDrag={() => { headerIsDragging.current = true; }}
                                            onScrollEndDrag={() => { headerIsDragging.current = false; }}
                                            onMomentumScrollBegin={() => { headerIsDragging.current = true; }}
                                            onMomentumScrollEnd={() => { headerIsDragging.current = false; }}
                                            onScroll={Animated.event(
                                                [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                                                { useNativeDriver: false }
                                            )}
                                        >
                                            <View style={{ flexDirection: 'row' }}>
                                                <View style={{ width: 60, paddingHorizontal: 8, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' }}>
                                                    <Text style={{ fontSize: 11, color: '#6B7280', fontWeight: '700', marginBottom: 6 }}>Select</Text>
                                                    <Checkbox value={selectAll} onValueChange={handleSelectAll} />
                                                </View>
                                                <Text style={{ width: 140, paddingHorizontal: 8, paddingVertical: 12, fontSize: 13, color: '#6B7280', fontWeight: '700', alignSelf: 'center' }}>New Attendance</Text>
                                                <Text style={{ width: 140, paddingHorizontal: 8, paddingVertical: 12, fontSize: 13, color: '#6B7280', fontWeight: '700', alignSelf: 'center' }}>Existing</Text>
                                                <Text style={{ width: 90, paddingHorizontal: 8, paddingVertical: 12, fontSize: 13, color: '#6B7280', fontWeight: '700', textAlign: 'right', alignSelf: 'center' }}>New Amt</Text>
                                                <Text style={{ width: 90, paddingHorizontal: 8, paddingVertical: 12, fontSize: 13, color: '#6B7280', fontWeight: '700', textAlign: 'right', alignSelf: 'center' }}>Total Amt</Text>
                                            </View>
                                        </Animated.ScrollView>
                                    </View>
                                </View>
                            )}
                        </View>
                    }
                    data={employees}
                    keyExtractor={item => item.empId.toString()}
                    renderItem={({ item }) => (
                         <EmployeeRow 
                            item={item}
                            attendanceTypes={attendanceTypes}
                            handleSelectEmployee={handleSelectEmployee}
                            handleAttendanceTypeChange={handleAttendanceTypeChange}
                            handleDeleteAttendance={handleDeleteAttendance}
                            scrollX={scrollX}
                        />
                    )}
                    ListFooterComponent={() => (
                        <View>
                            {employees.length > 0 && (
                                <View style={{ flexDirection: 'row', backgroundColor: '#F3F4F6', borderTopWidth: 2, borderTopColor: '#D1D5DB' }}>
                                    <View style={{ width: 120, paddingHorizontal: 12, paddingVertical: 12 }} />
                                    <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })} scrollEventThrottle={16}>
                                        <View style={{ flexDirection: 'row' }}>
                                            <View style={{ width: 430, paddingHorizontal: 12, paddingVertical: 12 }}>
                                                <Text style={{ fontSize: 16, color: '#1F2937', fontWeight: '700', textAlign: 'right' }}>Grand Total</Text>
                                            </View>
                                            <View style={{ width: 90, paddingHorizontal: 8, paddingVertical: 12 }}>
                                                <Text style={{ fontSize: 16, color: '#111827', fontWeight: '700', textAlign: 'right' }}>{dayTotalAmount.toFixed(2)}</Text>
                                            </View>
                                        </View>
                                    </Animated.ScrollView>
                                </View>
                            )}
                        </View>
                    )}
                    ListEmptyComponent={
                        <View style={{ margin: 16, backgroundColor: 'white', borderRadius: 12, shadowColor: '#000', shadowOpacity: 0.04, padding: 24, alignItems: 'center' }}>
                            {isLoading ? <ActivityIndicator size="large" /> : <Text style={{ textAlign: 'center', color: '#6B7280' }}>No employees found.</Text>}
                        </View>
                    }
                />
            </View>

            <View
                style={{
                    flexDirection: 'row',
                    justifyContent: 'space-around',
                    alignItems: 'center',
                    backgroundColor: 'white',
                    borderTopWidth: 1,
                    borderTopColor: '#E5E7EB',
                    shadowColor: '#000',
                    shadowOpacity: 0.03,
                    paddingLeft: 12,
                    paddingRight: 12,
                    paddingTop: 12,
                    paddingBottom: insets.bottom > 0 ? insets.bottom : 12,
                }}
            >
                <TouchableOpacity onPress={handleReset} disabled={isSubmitting} style={{ flex: 1, backgroundColor: '#6B7280', paddingVertical: 12, borderRadius: 8, marginRight: 8 }}>
                    <Text style={{ textAlign: 'center', fontSize: 16, fontWeight: '700', color: 'white' }}>Reset</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleSubmit} disabled={isSubmitting} style={{ flex: 1, paddingVertical: 12, borderRadius: 8, marginLeft: 8, backgroundColor: isSubmitting ? '#93C5FD' : '#2563EB' }}>
                    <Text style={{ textAlign: 'center', fontSize: 16, fontWeight: '700', color: 'white' }}>{isSubmitting ? "Submitting..." : "Submit"}</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default AddAttendanceScreen;
