import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import axios from 'axios';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// --- Step 1: Import Redux hooks and actions ---
import { useDispatch } from 'react-redux';
import { setInitialState } from '../../src/redux/companyYearSlice';


// --- LIVE SERVER URL ---
const API_BASE_URL = "http://3.130.0.226:8080";

const LoginScreen = () => {
    const router = useRouter();
    // --- Step 2: Initialize useDispatch ---
    const dispatch = useDispatch();

    const [formData, setFormData] = useState({
        username: '', password: '', cpId: '', yrId: '',
    });
    const [formErrors, setFormErrors] = useState({});
    const [companies, setCompanies] = useState([]);
    const [years, setYears] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [serverError, setServerError] = useState('');
    const [focusedField, setFocusedField] = useState('');
    const [isPasswordVisible, setPasswordVisible] = useState(false);

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                setIsDataLoading(true);
                const storedCpId = await AsyncStorage.getItem('cpId');
                const storedYrId = await AsyncStorage.getItem('yrId');
                
                setFormData(prev => ({ ...prev, cpId: storedCpId || '', yrId: storedYrId || '' }));

                const companyPromise = axios.get(`${API_BASE_URL}/company/getAll`);
                const yearPromise = axios.get(`${API_BASE_URL}/year/getAll`);

                const [companyResponse, yearResponse] = await Promise.all([companyPromise, yearPromise]);

                // Defensive check to ensure we always have an array
                const companyData = companyResponse.data.data || companyResponse.data;
                const yearData = yearResponse.data.data || yearResponse.data;

                setCompanies(Array.isArray(companyData) ? companyData : []);
                setYears(Array.isArray(yearData) ? yearData : []);

            } catch (error) {
                console.error("Fetch error:", error);
                let errorMessage = "Failed to load company and year data. Please try again.";
                if (axios.isAxiosError(error) && error.code === "ERR_NETWORK") {
                    errorMessage = "Network Error: Could not connect to the server.";
                }
                setServerError(errorMessage);
            } finally {
                setIsDataLoading(false);
            }
        };
        loadInitialData();
    }, []);

    const validateForm = () => {
        const errors = {};
        if (!formData.username.trim()) errors.username = "Username is required";
        if (!formData.password) errors.password = "Password is required";
        if (!formData.cpId) errors.cpId = "Please select a company";
        if (!formData.yrId) errors.yrId = "Please select a year";
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleChange = (name, value) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (formErrors[name]) {
            setFormErrors((prev) => ({ ...prev, [name]: '' }));
        }
        setServerError('');
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            setServerError("Please fill in all required fields.");
            return;
        }

        setIsLoading(true);
        setServerError('');

        try {
            const response = await axios.post(`${API_BASE_URL}/auth/login`, {
                username: formData.username,
                password: formData.password,
                cpId: Number(formData.cpId),
                yrId: Number(formData.yrId),
            });

            // --- CRASH FIX: Validate the server response before using it ---
            if (!response.data || !response.data.token) {
                // If there's no data or no token, throw an error to be caught below.
                throw new Error("Invalid login response from server.");
            }

            const { token } = response.data;
            await AsyncStorage.setItem("token", token);
            await AsyncStorage.setItem("cpId", formData.cpId);
            await AsyncStorage.setItem("yrId", formData.yrId);
            
            // --- Step 3: Find selected company/year and dispatch to Redux ---
            const selectedCompany = companies.find(c => c.cpId.toString() === formData.cpId);
            const selectedYear = years.find(y => y.yrId.toString() === formData.yrId);

            if (selectedCompany && selectedYear) {
                dispatch(setInitialState({
                    cpId: selectedCompany.cpId,
                    cpName: selectedCompany.cpName,
                    yrId: selectedYear.yrId,
                    yrShortName: selectedYear.yrShortName,
                }));
            } else {
                // This is a safeguard in case something goes wrong
                throw new Error("Could not find selected company or year in the lists.");
            }

            router.replace('/home');

        } catch (error) {
            console.error("Login error:", error);
            let errorMsg = "An unknown error occurred.";
             if (axios.isAxiosError(error)) {
                errorMsg = error.response?.data?.message || error.response?.data || "An error occurred during login.";
            } else if (error instanceof Error) {
                errorMsg = error.message;
            }
            setServerError(`Login failed: ${errorMsg}`);
        } finally {
            setIsLoading(false);
        }
    };

    const getBorderColor = (field) => {
        if (formErrors[field]) return 'border-red-500';
        if (focusedField === field) return 'border-blue-500';
        return 'border-gray-200';
    };

    return (
        <SafeAreaView className="flex-1 bg-gray-50">
            <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                className="flex-1"
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <ScrollView 
                        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
                        className="px-6 py-8"
                        showsVerticalScrollIndicator={false}
                    >
                        <View className="items-center mb-8">
                            <Image
                                source={{ uri: 'https://i.ibb.co/bF07j2c/logo-transparent.png' }}
                                className="w-24 h-24 mb-4"
                            />
                            <Text className="text-3xl font-bold text-gray-800">Welcome Back!</Text>
                            <Text className="text-base text-gray-500 mt-2">Sign in to access your account</Text>
                        </View>

                        <View className="bg-white p-6 rounded-2xl shadow-sm">
                            {serverError ? <Text className="bg-red-100 text-red-700 p-3 rounded-lg text-center mb-4">{serverError}</Text> : null}
                            
                            {isDataLoading ? <ActivityIndicator size="large" color="#3B82F6" className="my-8"/> : (
                                <>
                                    {/* Username Input */}
                                    <View className="mb-5">
                                        <Text className="text-sm font-semibold text-gray-600 mb-2">Username</Text>
                                        <View className={`flex-row items-center bg-gray-50 rounded-xl border p-3 transition-all duration-300 ${getBorderColor('username')}`}>
                                            <Feather name="user" size={20} color={focusedField === 'username' ? "#3B82F6" : "#6B7280"} />
                                            <TextInput
                                                className="flex-1 ml-3 text-base text-gray-800"
                                                placeholder="e.g., john.doe"
                                                placeholderTextColor="#9CA3AF"
                                                value={formData.username}
                                                onChangeText={(value) => handleChange('username', value)}
                                                onFocus={() => setFocusedField('username')}
                                                onBlur={() => setFocusedField('')}
                                                editable={!isLoading}
                                                autoCapitalize="none"
                                            />
                                        </View>
                                        {formErrors.username && <Text className="text-red-500 text-xs mt-1">{formErrors.username}</Text>}
                                    </View>

                                    {/* Password Input */}
                                    <View className="mb-5">
                                        <Text className="text-sm font-semibold text-gray-600 mb-2">Password</Text>
                                        <View className={`flex-row items-center bg-gray-50 rounded-xl border p-3 transition-all duration-300 ${getBorderColor('password')}`}>
                                            <Feather name="lock" size={20} color={focusedField === 'password' ? "#3B82F6" : "#6B7280"} />
                                            <TextInput
                                                className="flex-1 ml-3 text-base text-gray-800"
                                                placeholder="Your password"
                                                placeholderTextColor="#9CA3AF"
                                                secureTextEntry={!isPasswordVisible}
                                                value={formData.password}
                                                onChangeText={(value) => handleChange('password', value)}
                                                onFocus={() => setFocusedField('password')}
                                                onBlur={() => setFocusedField('')}
                                                editable={!isLoading}
                                            />
                                            <TouchableOpacity onPress={() => setPasswordVisible(!isPasswordVisible)}>
                                                <Feather name={isPasswordVisible ? "eye-off" : "eye"} size={20} color="#6B7280" />
                                            </TouchableOpacity>
                                        </View>
                                        {formErrors.password && <Text className="text-red-500 text-xs mt-1">{formErrors.password}</Text>}
                                    </View>
                                    
                                    {/* Company Picker */}
                                    <View className="mb-5">
                                      <Text className="text-sm font-semibold text-gray-600 mb-2">Company</Text>
                                      <View className={`bg-gray-50 rounded-xl border ${formErrors.cpId ? 'border-red-500' : 'border-gray-200'}`}>
                                          <Picker selectedValue={formData.cpId} onValueChange={(itemValue) => handleChange('cpId', itemValue)} enabled={!isLoading}>
                                              <Picker.Item label="Select Company..." value="" style={{color: '#9CA3AF'}} />
                                              {companies.map((company) => (
                                                  <Picker.Item key={company.cpId} label={company.cpName} value={String(company.cpId)} />
                                              ))}
                                          </Picker>
                                      </View>
                                      {formErrors.cpId && <Text className="text-red-500 text-xs mt-1">{formErrors.cpId}</Text>}
                                    </View>

                                    {/* Year Picker */}
                                    <View className="mb-5">
                                      <Text className="text-sm font-semibold text-gray-600 mb-2">Year</Text>
                                      <View className={`bg-gray-50 rounded-xl border ${formErrors.yrId ? 'border-red-500' : 'border-gray-200'}`}>
                                          <Picker selectedValue={formData.yrId} onValueChange={(itemValue) => handleChange('yrId', itemValue)} enabled={!isLoading}>
                                              <Picker.Item label="Select Year..." value="" style={{color: '#9CA3AF'}}/>
                                              {years.map((y) => (
                                                  <Picker.Item key={y.yrId} label={y.yrShortName} value={String(y.yrId)} />
                                              ))}
                                          </Picker>
                                      </View>
                                      {formErrors.yrId && <Text className="text-red-500 text-xs mt-1">{formErrors.yrId}</Text>}
                                    </View>

                                    {/* Submit Button */}
                                    <TouchableOpacity
                                        className={`py-3.5 rounded-xl mt-3 ${isLoading ? 'bg-blue-300' : 'bg-blue-500 active:bg-blue-600'}`}
                                        onPress={handleSubmit}
                                        disabled={isLoading}
                                    >
                                        {isLoading ? <ActivityIndicator color="#FFFFFF" /> : <Text className="text-white text-base font-bold text-center">Login</Text>}
                                    </TouchableOpacity>
                                </>
                            )}
                        </View>
                    </ScrollView>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default LoginScreen;

