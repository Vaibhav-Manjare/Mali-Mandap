import DateTimePicker from '@react-native-community/datetimepicker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
// New, correct way
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Path, Svg } from 'react-native-svg';
import { useSelector } from 'react-redux';
import CustomSearchableDropdown from '../../src/components/CustomSearchableDropdown';
import AttendanceTypeService from '../../src/services/AttendanceTypeService';
import LedgerService from '../../src/services/LedgerService';
import VendorAttendanceService from '../../src/services/VendorAttendanceService';

// --- SVG Icon Components ---
const ListIcon = () => (
    <Svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <Path d="M8 6H21" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M8 12H21" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M8 18H21" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M3 6H3.01" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M3 12H3.01" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M3 18H3.01" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
);

const BackIcon = () => (
    <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <Path d="M15 19.9201L8.47997 13.4001C7.70997 12.6301 7.70997 11.3701 8.47997 10.6001L15 4.08008" stroke="#FFFFFF" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
);


// --- Custom Alert Component ---
const CustomAlert = ({ visible, title, message, type, onConfirm, onClose }) => {
    if (!visible) return null;
    const isConfirm = type === 'confirm';
    return (
        <Modal transparent={true} animationType="fade" visible={visible}>
            <View className="flex-1 justify-center items-center bg-black/50">
                <View className="w-11/12 max-w-sm bg-white rounded-lg shadow-lg p-6">
                    <Text className="text-xl font-bold text-gray-800 mb-2">{title}</Text>
                    <Text className="text-base text-gray-600 mb-6">{message}</Text>
                    <View className={`flex-row ${isConfirm ? 'justify-between' : 'justify-end'}`}>
                        {isConfirm && (
                            <TouchableOpacity onPress={onClose} className="bg-gray-200 py-2 px-6 rounded-lg">
                                <Text className="text-gray-800 font-bold">Cancel</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity onPress={onConfirm} className={`${isConfirm ? 'bg-red-500' : 'bg-blue-500'} py-2 px-6 rounded-lg`}>
                            <Text className="text-white font-bold">{isConfirm ? 'Delete' : 'OK'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};


// --- Date conversion functions ---
const convertToServerFormat = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${day}-${month}-${year}`;
};

const AddVendorAttendanceScreen = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { id } = params;
    const isEditing = Boolean(id);
    const { cpId, yrId } = useSelector((state) => state.companyYear);
    const insets = useSafeAreaInsets();

    const [vendorAttendance, setVendorAttendance] = useState({
        vaLedger: { lgId: "" },
        vaType: { atId: "" },
        vaSelectionDate: new Date(),
        vaQuantity: "",
        vaAmount: "",
        vaRemark: "",
    });

    const [ledgers, setLedgers] = useState([]);
    const [attendanceTypes, setAttendanceTypes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    
    const [selectedLedgerName, setSelectedLedgerName] = useState('');
    const [selectedTypeName, setSelectedTypeName] = useState('');

    const [alertVisible, setAlertVisible] = useState(false);
    const [alertConfig, setAlertConfig] = useState({ title: '', message: '', type: 'info', onConfirm: () => {} });

    const showAlert = (title, message, type = 'info', onConfirm = () => {}) => {
        setAlertConfig({ title, message, type, onConfirm });
        setAlertVisible(true);
    };

    // --- Data Fetching ---
    const fetchData = useCallback(async () => {
        if (!cpId) return;
        setIsLoading(true);
        try {
            const [ledgerRes, attTypeRes] = await Promise.all([
                LedgerService.getFilteredLedgersByCompanyId(cpId),
                AttendanceTypeService.getAllAttendanceTypesByCompanyId(cpId)
            ]);
            
            setLedgers(
                (ledgerRes.data || [])
                    .filter(l => l.lgType === 1)
                    .map(l => ({ id: l.lgId, label: l.lgName }))
            );
            
            setAttendanceTypes(
                (attTypeRes.data || [])
                    .map(t => ({ id: t.atId, label: `${t.atName} (${getAmountForType(t, attTypeRes.data).toFixed(2)})`, fullType: t }))
            );

            if (isEditing) {
                const response = await VendorAttendanceService.getVendorAttendanceById(id);
                const data = response.data;
                const [day, month, year] = data.vaSelectionDate.split('-');
                
                setVendorAttendance({
                    ...data,
                    vaSelectionDate: new Date(year, month - 1, day),
                });
                const initialLedger = ledgerRes.data.find(l => l.lgId === data.vaLedger?.lgId);
                const initialType = attTypeRes.data.find(t => t.atId === data.vaType?.atId);
                if(initialLedger) setSelectedLedgerName(initialLedger.lgName);
                if(initialType) setSelectedTypeName(`${initialType.atName} (${getAmountForType(initialType, attTypeRes.data).toFixed(2)})`);
            }

        } catch (error) {
            showAlert("Data Load Error", "Could not load required data. Please check your network connection and try again.", 'error');
        } finally {
            setIsLoading(false);
        }
    }, [cpId, id, isEditing]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // --- Helper Functions ---
    const getAmountForType = (type, allTypes) => {
        const selectedType = allTypes.find(t => t.atId === type.atId);
        if (!selectedType || !selectedType.atAmountDateHistory || selectedType.atAmountDateHistory.length === 0) return 0;
        
        const latestAmount = selectedType.atAmountDateHistory.reduce((latest, current) => {
            const latestDate = new Date(latest.ahEffectiveDate);
            const currentDate = new Date(current.ahEffectiveDate);
            return currentDate > latestDate ? current : latest;
        });
        return latestAmount.ahAmount || 0;
    };

    const calculateTotalAmount = (atId, quantity) => {
        const type = attendanceTypes.find(t => t.id === atId)?.fullType;
        if (!type || !quantity) return "";
        const amountPerUnit = getAmountForType(type, attendanceTypes.map(t => t.fullType));
        return (amountPerUnit * parseFloat(quantity)).toFixed(2);
    };

    // --- Event Handlers ---
    const handleDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setVendorAttendance(prev => ({ ...prev, vaSelectionDate: selectedDate }));
        }
    };

    const handleInputChange = (name, value) => {
        setVendorAttendance(prev => {
            const newState = { ...prev, [name]: value };
            if (name === "vaQuantity" && newState.vaType.atId) {
                newState.vaAmount = calculateTotalAmount(newState.vaType.atId, value);
            }
            return newState;
        });
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            const formattedData = {
                ...vendorAttendance,
                vaSelectionDate: convertToServerFormat(vendorAttendance.vaSelectionDate),
                vaCompany: { cpId },
                vaYear: { yrId },
            };

            if (isEditing) {
                await VendorAttendanceService.updateVendorAttendanceById(id, formattedData);
            } else {
                await VendorAttendanceService.createVendorAttendance(formattedData);
            }
            showAlert(
                "Success", 
                `Vendor attendance has been ${isEditing ? 'updated' : 'added'} successfully.`, 
                'success', 
                () => router.back()
            );
        } catch (error) {
            showAlert("Save Error", `An error occurred while saving the attendance. Please try again.`, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return <ActivityIndicator size="large" className="flex-1 justify-center items-center" />;
    }

    return (
        <SafeAreaView className="flex-1 bg-gray-100">
           <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
            style={{ flex: 1 }}
        >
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
            {/* Professional Header */}
            <View style={{ paddingTop: insets.top }} className="bg-blue-600 shadow-md">
                <View className="p-4 flex-row justify-between items-center">
                    <TouchableOpacity onPress={() => router.back()} className="p-2">
                        <BackIcon />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-white">
                        {isEditing ? "Edit Vendor Attendance" : "Add Vendor Attendance"}
                    </Text>
                    <TouchableOpacity 
                        onPress={() => router.push('/(auth)/vendorAttendanceList')} 
                        className="bg-blue-500 p-2 rounded-lg flex-row items-center space-x-2"
                    >
                        <ListIcon />
                    </TouchableOpacity>

                   
                </View>
            </View>

            <ScrollView>
                <View className="p-4">
                    <View className="bg-white rounded-lg shadow-md p-6 space-y-6">
                        {/* Vendor Ledger Dropdown */}
                        <View>
                            <Text className="text-base font-medium text-gray-600 mb-2">Vendor</Text>
                            <CustomSearchableDropdown
                                options={ledgers}
                                onSelect={(item) => {
                                    setVendorAttendance(prev => ({ ...prev, vaLedger: { lgId: item.id } }));
                                    setSelectedLedgerName(item.label);
                                }}
                                placeholder="Select a Vendor"
                                displayValue={selectedLedgerName}
                                filterFunction={(options, term) => 
                                    options.filter(opt => opt.label.toLowerCase().includes(term.toLowerCase()))
                                }
                            />
                        </View>

                        {/* Attendance Type Dropdown */}
                        <View>
                            <Text className="text-base font-medium text-gray-600 mb-2">Attendance Type</Text>
                            <CustomSearchableDropdown
                                options={attendanceTypes}
                                onSelect={(item) => {
                                    const newAmount = calculateTotalAmount(item.id, vendorAttendance.vaQuantity);
                                    setVendorAttendance(prev => ({ ...prev, vaType: { atId: item.id }, vaAmount: newAmount }));
                                    setSelectedTypeName(item.label);
                                }}
                                placeholder="Select an Attendance Type"
                                displayValue={selectedTypeName}
                                filterFunction={(options, term) => 
                                    options.filter(opt => opt.label.toLowerCase().includes(term.toLowerCase()))
                                }
                            />
                        </View>

                        {/* Date Picker */}
                        <View>
                            <Text className="text-base font-medium text-gray-600 mb-2">Date</Text>
                            <TouchableOpacity onPress={() => setShowDatePicker(true)} className="bg-white p-3 rounded-md border border-gray-300">
                                <Text className="text-base text-blue-600 font-semibold">{vendorAttendance.vaSelectionDate.toLocaleDateString()}</Text>
                            </TouchableOpacity>
                            {showDatePicker && (
                                <DateTimePicker value={vendorAttendance.vaSelectionDate} mode="date" display="default" onChange={handleDateChange} />
                            )}
                        </View>

                        {/* Quantity Input */}
                        <View>
                            <Text className="text-base font-medium text-gray-600 mb-2">Quantity</Text>
                            <TextInput
                                value={String(vendorAttendance.vaQuantity)}
                                onChangeText={(val) => handleInputChange('vaQuantity', val)}
                                placeholder="Enter Quantity"
                                keyboardType="numeric"
                                className="bg-white p-3 rounded-md border border-gray-300 text-base"
                            />
                        </View>

                        {/* Amount Display */}
                        <View>
                            <Text className="text-base font-medium text-gray-600 mb-2">Total Amount</Text>
                            <TextInput
                                value={String(vendorAttendance.vaAmount)}
                                editable={false}
                                placeholder="Total amount will be calculated"
                                className="bg-gray-100 p-3 rounded-md border border-gray-300 text-base text-gray-500"
                            />
                        </View>

                        {/* Remark Input */}
                        <View>
                            <Text className="text-base font-medium text-gray-600 mb-2">Remark</Text>
                            <TextInput
                                value={vendorAttendance.vaRemark}
                                onChangeText={(val) => handleInputChange('vaRemark', val)}
                                placeholder="Enter Remark"
                                className="bg-white p-3 rounded-md border border-gray-300 text-base h-24"
                                multiline
                                textAlignVertical="top"
                            />
                        </View>

                        {/* Action Buttons */}
                        <View className="flex-row justify-around pt-4">
                            <TouchableOpacity
                                onPress={() => router.back()}
                                className="flex-1 bg-gray-500 py-3 rounded-lg mr-2 active:bg-gray-600"
                            >
                                <Text className="text-center text-lg font-bold text-white">Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleSubmit}
                                disabled={isSubmitting}
                                className={`flex-1 py-3 rounded-lg ml-2 ${isSubmitting ? 'bg-blue-300' : 'bg-blue-600 active:bg-blue-700'}`}
                            >
                                <Text className="text-center text-lg font-bold text-white">
                                    {isSubmitting ? "Saving..." : "Save"}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default AddVendorAttendanceScreen;
