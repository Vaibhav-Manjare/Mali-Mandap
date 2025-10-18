import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import {  ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { Path, Svg } from 'react-native-svg'; // Import Svg and Path
import { useDispatch, useSelector } from 'react-redux';
import { clearCompanyYear } from '../../src/redux/companyYearSlice';
// New, correct way
import { SafeAreaView } from 'react-native-safe-area-context';
// --- SVG Icon Components for a professional look ---

const CalendarIcon = () => (
    <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center">
        <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M8 2V5" stroke="#3B82F6" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M16 2V5" stroke="#3B82F6" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M3.5 9.08984H20.5" stroke="#3B82F6" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M21 8.5V17C21 20 19.5 22 16 22H8C4.5 22 3 20 3 17V8.5C3 5.5 4.5 3.5 8 3.5H16C19.5 3.5 21 5.5 21 8.5Z" stroke="#3B82F6" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M15.6947 13.7002H15.7037" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M15.6947 16.7002H15.7037" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M11.9955 13.7002H12.0045" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M11.9955 16.7002H12.0045" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M8.29431 13.7002H8.30331" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M8.29431 16.7002H8.30331" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </Svg>
    </View>
);

const VendorIcon = () => (
    <View className="w-12 h-12 bg-green-100 rounded-full items-center justify-center">
        <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M2 2H6.34C7.23 2 8.01 2.61 8.28 3.48L10.5 10H18.5C19.88 10 21 11.12 21 12.5V12.5C21 13.88 19.88 15 18.5 15H10.5" stroke="#10B981" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M10.5 15H8.88C7.38 15 6.63 16.25 7.03 17.68L8 21" stroke="#10B981" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M16.5 15H18.5C19.88 15 21 13.88 21 12.5V12.5C21 11.12 19.88 10 18.5 10" stroke="#10B981" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M7.5 18.5C8.88071 18.5 10 17.3807 10 16C10 14.6193 8.88071 13.5 7.5 13.5C6.11929 13.5 5 14.6193 5 16C5 17.3807 6.11929 18.5 7.5 18.5Z" stroke="#10B981" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M17.5 18.5C18.8807 18.5 20 17.3807 20 16C20 14.6193 18.8807 13.5 17.5 13.5C16.1193 13.5 15 14.6193 15 16C15 17.3807 16.1193 18.5 17.5 18.5Z" stroke="#10B981" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
        </Svg>
    </View>
);

const LedgerIcon = () => (
    <View className="w-12 h-12 bg-purple-100 rounded-full items-center justify-center">
        <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M14.5 2H6.5C4 2 2 4 2 6.5V17.5C2 20 4 22 6.5 22H17.5C20 22 22 20 22 17.5V8.5L14.5 2Z" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M14 2V9H21" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M8 13H12" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M8 17H16" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </Svg>
    </View>
);

const LogoutIcon = () => (
    <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center">
        <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M8.90002 7.55999C9.21002 3.95999 11.06 2.48999 15.11 2.48999H15.24C19.71 2.48999 21.5 4.27999 21.5 8.74999V15.27C21.5 19.74 19.71 21.53 15.24 21.53H15.11C11.09 21.53 9.24002 20.08 8.91002 16.54" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M15 12H3.62" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M5.85 8.6499L2.5 11.9999L5.85 15.3499" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </Svg>
    </View>
);

const ChevronRightIcon = () => (
    <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <Path d="M8.91016 19.9201L15.4302 13.4001C16.2002 12.6301 16.2002 11.3701 15.4302 10.6001L8.91016 4.08008" stroke="#6B7280" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
);


const HomeScreen = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const { cpName, yrShortName } = useSelector((state) => state.companyYear);

    const handleLogout = () => {
        dispatch(clearCompanyYear());
        AsyncStorage.removeItem('token');
        router.replace('/'); // Navigate back to the login screen
    };

    const menuItems = [
        {
            title: 'Employee Attendance',
            icon: <CalendarIcon />,
            action: () => router.push('/(auth)/addAttendance'),
            description: 'Add or edit daily attendance records.'
        },
        {
            title: 'Vendor Attendance',
            icon: <VendorIcon />,
            action: () => router.push('/(auth)/addVendorAttendance'),
            description: 'Manage records for external vendors.'
        },
        {
            title: 'Ledger',
            icon: <LedgerIcon />,
            action: () => router.push('/(auth)/LedgerList'),
            description: 'View and manage ledger details.'
        },
        {
            title: 'Logout',
            icon: <LogoutIcon />,
            action: handleLogout,
            description: 'Sign out and return to the login screen.'
        }
    ];

    return (
        <SafeAreaView className="flex-1 bg-gray-100">
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                <View className="flex-1 justify-center p-6">
                    {/* Header Section */}
                    <View className="items-center mb-12">
                        <Text className="text-3xl font-bold text-gray-800">Dashboard</Text>
                        <Text className="text-lg text-gray-500 mt-1">Welcome back!</Text>
                    </View>

                    {/* Info Card */}
                    <View className="mb-8 bg-white p-5 rounded-2xl shadow-md border border-gray-200">
                        <Text className="text-lg font-bold text-gray-800 text-center">Current Session</Text>
                        <View className="mt-3 border-t border-gray-200 pt-3 flex-row justify-around">
                            <View className="items-center">
                                <Text className="text-base text-gray-500">Company</Text>
                                <Text className="text-lg font-semibold text-blue-600">{cpName || 'N/A'}</Text>
                            </View>
                            <View className="items-center">
                                <Text className="text-base text-gray-500">Year</Text>
                                <Text className="text-lg font-semibold text-blue-600">{yrShortName || 'N/A'}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Menu Options */}
                    <View className="space-y-4 w-full">
                        {menuItems.map((item, index) => (
                            <TouchableOpacity
                                key={index}
                                onPress={item.action}
                                className="bg-white p-4 rounded-xl shadow-sm flex-row items-center active:bg-gray-200 border border-gray-200"
                            >
                                {item.icon}
                                <View className="flex-1 ml-4">
                                    <Text className="text-lg font-bold text-gray-900">{item.title}</Text>
                                    <Text className="text-sm text-gray-500 mt-1">{item.description}</Text>
                                </View>
                                <ChevronRightIcon />
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default HomeScreen;
