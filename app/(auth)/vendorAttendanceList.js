import React, { useState, useEffect, useCallback } from 'react';
import {  View, Text, TextInput, TouchableOpacity, ActivityIndicator, FlatList, Modal, Platform } from 'react-native';
import { useSelector } from 'react-redux';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Svg, Path } from 'react-native-svg';
import DateTimePicker from '@react-native-community/datetimepicker';
import VendorAttendanceService from '../../src/services/VendorAttendanceService';
import Pagination from '../../src/components/Pagination'; // Import the new component
// New, correct way
import { SafeAreaView } from 'react-native-safe-area-context';
// --- SVG Icon Components ---
const AddIcon = () => (
    <Svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <Path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M8 12H16" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M12 16V8" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
);
const EditIcon = () => (
    <Svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <Path d="M11 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22H15C20 22 22 20 22 15V13" stroke="#4A5568" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M16.04 3.03003L8.16 10.91C7.86 11.21 7.56 11.79 7.5 12.22L7.07 15.23C6.91 16.32 7.68 17.08 8.77 16.93L11.78 16.5C12.21 16.44 12.79 16.14 13.09 15.84L20.97 7.96003C22.34 6.59003 22.98 5.02003 20.97 3.01003C18.96 0.990029 17.41 1.66003 16.04 3.03003Z" stroke="#4A5568" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M14.91 4.15039C15.58 6.54039 17.45 8.41039 19.85 9.08039" stroke="#4A5568" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
);
const DeleteIcon = () => (
    <Svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <Path d="M21 5.97998C17.67 5.64998 14.32 5.47998 10.98 5.47998C9 5.47998 7.02 5.57998 5.04 5.77998L3 5.97998" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M8.5 4.97L8.72 3.66C8.88 2.71 9 2 10.69 2H13.31C15 2 15.13 2.75 15.28 3.67L15.5 4.97" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M18.85 9.14001L18.2 19.21C18.09 20.78 18 22 15.21 22H8.79002C6.00002 22 5.91002 20.78 5.80002 19.21L5.15002 9.14001" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M10.33 16.5H13.66" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <Path d="M9.5 12.5H14.5" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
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

const toServerFormat = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${day}-${month}-${year}`;
};

// --- List Header Component (Memoized to prevent re-renders) ---
const ListHeader = React.memo(({ searchTerm, setSearchTerm, searchDate, setSearchDate, setShowDatePicker }) => {
    return (
        <View className="p-4 bg-white border-b border-gray-200">
            <TextInput
                placeholder="Search by Vendor or Type..."
                value={searchTerm}
                onChangeText={setSearchTerm}
                className="bg-gray-200 p-3 rounded-lg text-base mb-4"
            />
            <View className="flex-row items-center">
                <TouchableOpacity onPress={() => setShowDatePicker(true)} className="flex-1 bg-gray-200 p-3 rounded-lg">
                    <Text className="text-base text-gray-700">{searchDate ? `Date: ${toServerFormat(searchDate)}` : "Filter by Date"}</Text>
                </TouchableOpacity>
                {searchDate && (
                     <TouchableOpacity onPress={() => setSearchDate(null)} className="ml-2 p-3 bg-red-500 rounded-lg">
                        <Text className="text-white font-bold">Clear</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
});

const VendorAttendanceListScreen = () => {
    const router = useRouter();
    const { cpId, yrId } = useSelector((state) => state.companyYear);
    const insets = useSafeAreaInsets();

    const [allVendorAttendances, setAllVendorAttendances] = useState([]);
    const [displayedAttendances, setDisplayedAttendances] = useState([]);
    const [page, setPage] = useState(0);
    const [size] = useState(10);
    const [totalPages, setTotalPages] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
    const [searchDate, setSearchDate] = useState(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertConfig, setAlertConfig] = useState({});

    const showAlert = (title, message, type = 'info', onConfirm = () => {}) => {
        setAlertConfig({ title, message, type, onConfirm });
        setAlertVisible(true);
    };
    
    const parseDate = (dateStr) => {
        const [day, month, year] = dateStr.split("-");
        return new Date(`${year}-${month}-${day}`).getTime();
    };

    const fetchVendorAttendances = useCallback(() => {
        if (!cpId || !yrId) return;
        setIsLoading(true);
        VendorAttendanceService.getAllVendorAttendancesByCompanyIdAndYearId(cpId, yrId, 0, 10000)
            .then((response) => {
                const sorted = (response.data.content || []).sort((a, b) => parseDate(b.vaSelectionDate) - parseDate(a.vaSelectionDate));
                setAllVendorAttendances(sorted);
            })
            .catch(() => {
                showAlert("Error", "Failed to fetch vendor attendances.", 'error');
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, [cpId, yrId]);

    useEffect(() => {
        fetchVendorAttendances();
    }, [fetchVendorAttendances]);
    
    // Debounce search term
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 500); // 500ms delay
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // This effect now handles all filtering and pagination on the client side
    useEffect(() => {
        let filtered = allVendorAttendances;

        if (debouncedSearchTerm) {
            const lowerSearchTerm = debouncedSearchTerm.toLowerCase();
            filtered = filtered.filter(va => 
                (va.vaLedger?.lgName || '').toLowerCase().includes(lowerSearchTerm) ||
                (va.vaType?.atName || '').toLowerCase().includes(lowerSearchTerm) ||
                String(va.vaQuantity).includes(lowerSearchTerm) ||
                String(va.vaAmount).toLowerCase().includes(lowerSearchTerm)
            );
        }

        if (searchDate) {
            const formattedSearchDate = toServerFormat(searchDate);
            filtered = filtered.filter(va => va.vaSelectionDate === formattedSearchDate);
        }

        setTotalPages(Math.ceil(filtered.length / size));
        const paginatedData = filtered.slice(page * size, (page + 1) * size);
        setDisplayedAttendances(paginatedData);

    }, [debouncedSearchTerm, searchDate, allVendorAttendances, page, size]);

    // Reset page to 0 when filters change
    useEffect(() => {
        setPage(0);
    }, [debouncedSearchTerm, searchDate]);

    const handleDelete = (vaId) => {
        showAlert(
            "Confirm Deletion",
            "Are you sure you want to delete this vendor attendance?",
            'confirm',
            async () => {
                try {
                    await VendorAttendanceService.deleteVendorAttendanceById(vaId);
                    showAlert("Success", "Vendor attendance deleted successfully.", 'success', fetchVendorAttendances);
                } catch (error) {
                    showAlert("Error", "Failed to delete vendor attendance.", 'error');
                }
            }
        );
    };

    const handleEdit = (vaId) => {
        router.push({ pathname: '/(auth)/addVendorAttendance', params: { id: vaId } });
    };
    
    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setSearchDate(selectedDate);
        }
    };

    const renderItem = ({ item, index }) => (
        <View className="bg-white rounded-lg shadow-sm mb-4 p-4">
            <View className="flex-row justify-between items-start">
                <View className="flex-1">
                    <Text className="text-xs text-gray-500">#{page * size + index + 1}</Text>
                    <Text className="text-lg font-bold text-gray-800 mt-1">{item.vaLedger?.lgName || "N/A"}</Text>
                    <Text className="text-base text-blue-600">{item.vaType?.atName || "N/A"}</Text>
                </View>
                <View className="flex-row space-x-2">
                    <TouchableOpacity onPress={() => handleEdit(item.vaId)} className="p-2 bg-gray-100 rounded-full">
                        <EditIcon />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDelete(item.vaId)} className="p-2 bg-red-100 rounded-full">
                        <DeleteIcon />
                    </TouchableOpacity>
                </View>
            </View>
            <View className="border-t border-gray-200 mt-4 pt-4 flex-row justify-between">
                <View className="items-center">
                    <Text className="text-sm text-gray-500">Date</Text>
                    <Text className="text-base font-semibold text-gray-700">{item.vaSelectionDate}</Text>
                </View>
                <View className="items-center">
                    <Text className="text-sm text-gray-500">Quantity</Text>
                    <Text className="text-base font-semibold text-gray-700">{item.vaQuantity}</Text>
                </View>
                <View className="items-center">
                    <Text className="text-sm text-gray-500">Amount</Text>
                    <Text className="text-base font-semibold text-gray-700">{item.vaAmount.toFixed(2)}</Text>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-gray-100">
            <CustomAlert
                visible={alertVisible}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onClose={() => setAlertVisible(false)}
                onConfirm={() => {
                    setAlertVisible(false);
                    if (alertConfig.onConfirm) alertConfig.onConfirm();
                }}
            />
            <View style={{ paddingTop: insets.top }} className="bg-blue-600 shadow-md">
                <View className="p-4 flex-row justify-between items-center">
                    <TouchableOpacity onPress={() => router.back()} className="p-2">
                        <BackIcon />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-white">
                        Vendor Attendance List
                    </Text>
                    <TouchableOpacity 
                        onPress={() => router.push('/(auth)/addVendorAttendance')}
                        className="bg-blue-500 p-2 rounded-full"
                    >
                        <AddIcon />
                    </TouchableOpacity>
                </View>
            </View>

            {isLoading ? (
                <ActivityIndicator size="large" className="flex-1" />
            ) : (
                <FlatList
                    data={displayedAttendances}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.vaId.toString()}
                    contentContainerStyle={{ padding: 16 }}
                    ListHeaderComponent={
                        <ListHeader 
                            searchTerm={searchTerm}
                            setSearchTerm={setSearchTerm}
                            searchDate={searchDate}
                            setSearchDate={setSearchDate}
                            setShowDatePicker={setShowDatePicker}
                        />
                    }
                    ListEmptyComponent={
                        <View className="items-center justify-center mt-20">
                            <Text className="text-lg text-gray-500">No records found.</Text>
                        </View>
                    }
                    ListFooterComponent={
                        <Pagination 
                            page={page} 
                            totalPages={totalPages} 
                            onPageChange={setPage} 
                        />
                    }
                />
            )}
            {showDatePicker && (
                <DateTimePicker value={searchDate || new Date()} mode="date" display="default" onChange={onDateChange} />
            )}
        </SafeAreaView>
    );
};

export default VendorAttendanceListScreen;
