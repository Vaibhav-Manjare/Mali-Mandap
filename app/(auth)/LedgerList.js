import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Path, Svg } from 'react-native-svg';
import { useSelector } from 'react-redux';
import Pagination from '../../src/components/Pagination';
import LedgerService from '../../src/services/LedgerService';
// New, correct way
import { SafeAreaView } from 'react-native-safe-area-context';

// --- SVG Icon Components ---
const BackIcon = () => (
    <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <Path d="M15 19.9201L8.47997 13.4001C7.70997 12.6301 7.70997 11.3701 8.47997 10.6001L15 4.08008" stroke="#FFFFFF" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
);

// --- Custom Alert Component ---
const CustomAlert = ({ visible, title, message, onConfirm }) => {
    if (!visible) return null;
    return (
        <Modal transparent={true} animationType="fade" visible={visible}>
            <View className="flex-1 justify-center items-center bg-black/50">
                <View className="w-11/12 max-w-sm bg-white rounded-lg shadow-lg p-6">
                    <Text className="text-xl font-bold text-gray-800 mb-2">{title}</Text>
                    <Text className="text-base text-gray-600 mb-6">{message}</Text>
                    <View className="flex-row justify-end">
                        <TouchableOpacity onPress={onConfirm} className="bg-blue-500 py-2 px-6 rounded-lg">
                            <Text className="text-white font-bold">OK</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

// --- List Header Component (Memoized to prevent re-renders) ---
const ListHeader = React.memo(({ searchTerm, setSearchTerm }) => {
    return (
        <View className="p-4 bg-white border-b border-gray-200">
            <TextInput
                placeholder="Search by Name, Type, or Contact..."
                value={searchTerm}
                onChangeText={setSearchTerm}
                className="bg-gray-200 p-3 rounded-lg text-base"
            />
        </View>
    );
});


const LedgerListScreen = () => {
    const router = useRouter();
    const { cpId, yrId } = useSelector((state) => state.companyYear);
    const insets = useSafeAreaInsets();

    const [allLedgers, setAllLedgers] = useState([]);
    const [displayedLedgers, setDisplayedLedgers] = useState([]);
    const [page, setPage] = useState(0);
    const [size] = useState(10);
    const [totalPages, setTotalPages] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
    
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertConfig, setAlertConfig] = useState({});

    const ledgerTypeMap = { 0: "Client", 1: "Vendor", 2: "Supplier", 3: "Other" };

    const showAlert = (title, message) => {
        setAlertConfig({ title, message });
        setAlertVisible(true);
    };

    const fetchLedgers = useCallback(() => {
        if (!cpId) return;
        setIsLoading(true);
        // Fetch all ledgers by requesting a very large page size.
        LedgerService.getAllLedgersByCompanyIdWithPages(cpId, 0, 10000)
            .then((response) => {
                setAllLedgers(response.data.content || []);
            })
            .catch(() => {
                showAlert("Error", "Failed to fetch ledgers.");
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, [cpId]);

    useEffect(() => {
        fetchLedgers();
    }, [fetchLedgers]);

    // Debounce search term
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // Handle filtering and pagination
    useEffect(() => {
        let filtered = allLedgers;
        if (debouncedSearchTerm) {
            const lowerSearchTerm = debouncedSearchTerm.toLowerCase();
            filtered = allLedgers.filter(ledger => 
                (ledger.lgName || '').toLowerCase().includes(lowerSearchTerm) ||
                (ledgerTypeMap[ledger.lgType] || "unknown").toLowerCase().includes(lowerSearchTerm) ||
                (ledger.lgContNo || "").toLowerCase().includes(lowerSearchTerm)
            );
        }
        setTotalPages(Math.ceil(filtered.length / size));
        const paginatedData = filtered.slice(page * size, (page + 1) * size);
        setDisplayedLedgers(paginatedData);
    }, [debouncedSearchTerm, allLedgers, page, size]);
    
    useEffect(() => {
        setPage(0);
    }, [debouncedSearchTerm]);

    const renderItem = ({ item }) => (
        <TouchableOpacity 
            onPress={() => router.push({ pathname: '/(auth)/ledgerView', params: { lgId: item.lgId, cpId: cpId, yrId: yrId } })}
            className="bg-white rounded-lg shadow-sm mb-4 p-4 active:bg-gray-200"
        >
            <View className="flex-row justify-between items-start">
                <View className="flex-1">
                    <Text className="text-lg font-bold text-gray-800">{item.lgName || "N/A"}</Text>
                    <Text className="text-base text-blue-600">{ledgerTypeMap[item.lgType] || "Unknown"}</Text>
                </View>
                <View className={`px-3 py-1 rounded-full ${item.lgStatus === 1 ? 'bg-green-100' : 'bg-red-100'}`}>
                    <Text className={`font-bold ${item.lgStatus === 1 ? 'text-green-700' : 'text-red-700'}`}>
                        {item.lgStatus === 1 ? "Active" : "Inactive"}
                    </Text>
                </View>
            </View>
            <View className="border-t border-gray-200 mt-4 pt-4">
                <Text className="text-sm text-gray-500">Contact: {item.lgContNo || "N/A"}</Text>
                <Text className="text-sm text-gray-500">Director: {item.lgDirectorName || "N/A"}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView className="flex-1 bg-gray-100">
            <CustomAlert
                visible={alertVisible}
                title={alertConfig.title}
                message={alertConfig.message}
                onConfirm={() => setAlertVisible(false)}
            />
            <View style={{ paddingTop: insets.top }} className="bg-blue-600 shadow-md">
                <View className="p-4 flex-row justify-between items-center">
                    <TouchableOpacity onPress={() => router.back()} className="p-2">
                        <BackIcon />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-white">
                        Ledger List
                    </Text>
                    <View className="w-8" /> 
                </View>
            </View>

            {isLoading ? (
                <ActivityIndicator size="large" className="flex-1" />
            ) : (
                <FlatList
                    data={displayedLedgers}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.lgId.toString()}
                    contentContainerStyle={{ padding: 16 }}
                    ListHeaderComponent={<ListHeader searchTerm={searchTerm} setSearchTerm={setSearchTerm} />}
                    ListEmptyComponent={
                        <View className="items-center justify-center mt-20">
                            <Text className="text-lg text-gray-500">No ledgers found.</Text>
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
        </SafeAreaView>
    );
};

export default LedgerListScreen;

