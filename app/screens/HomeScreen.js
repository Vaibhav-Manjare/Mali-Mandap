import React from 'react';
import {  View, Text, TouchableOpacity } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { clearCompanyYear } from '../../src/redux/companyYearSlice';
import { styles } from '../../src/styles/styles';
// New, correct way
import { SafeAreaView } from 'react-native-safe-area-context';
const HomeScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { cpName, yrShortName } = useSelector((state) => state.companyYear);

    const handleLogout = () => {
        dispatch(clearCompanyYear());
        AsyncStorage.removeItem('token');
        navigation.replace('Login');
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.homeContent}>
                <Text style={styles.title}>Welcome!</Text>
                <Text style={styles.subtitle}>You are logged in.</Text>
                <View style={styles.infoBox}>
                    <Text style={styles.infoText}>Company: {cpName || 'N/A'}</Text>
                    <Text style={styles.infoText}>Year: {yrShortName || 'N/A'}</Text>
                </View>
                <TouchableOpacity style={styles.button} onPress={handleLogout}>
                    <Text style={styles.buttonText}>Logout</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default HomeScreen;