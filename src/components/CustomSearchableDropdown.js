import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Modal, SafeAreaView } from 'react-native';
import { Svg, Path } from 'react-native-svg';

const ChevronDownIcon = () => (
    <Svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <Path d="M19.9201 8.9502L13.4001 15.4702C12.6301 16.2402 11.3701 16.2402 10.6001 15.4702L4.08008 8.9502" stroke="#6B7280" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
);

const CustomSearchableDropdown = ({
    options,
    onSelect,
    placeholder,
    displayValue,
    filterFunction,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredOptions, setFilteredOptions] = useState(options);

    useEffect(() => {
        if (searchTerm) {
            setFilteredOptions(filterFunction(options, searchTerm));
        } else {
            setFilteredOptions(options);
        }
    }, [searchTerm, options]);
    
    useEffect(() => {
        // When the parent component provides a displayValue, update the search term
        setSearchTerm(displayValue || '');
    }, [displayValue]);

    const handleSelect = (item) => {
        onSelect(item);
        setIsOpen(false);
    };

    return (
        <View>
            <TouchableOpacity
                onPress={() => setIsOpen(true)}
                className="bg-white p-3 rounded-md border border-gray-300 flex-row justify-between items-center"
            >
                <Text className={`text-base ${displayValue ? 'text-gray-800' : 'text-gray-400'}`}>
                    {displayValue || placeholder}
                </Text>
                <ChevronDownIcon />
            </TouchableOpacity>

            <Modal
                transparent={true}
                animationType="slide"
                visible={isOpen}
                onRequestClose={() => setIsOpen(false)}
            >
                <SafeAreaView className="flex-1 justify-end bg-black/50">
                    <View className="bg-gray-100 rounded-t-2xl h-3/4">
                        <View className="p-4 border-b border-gray-200">
                            <TextInput
                                placeholder={`Search for a ${placeholder.toLowerCase()}...`}
                                value={searchTerm}
                                onChangeText={setSearchTerm}
                                className="bg-white p-3 rounded-lg border border-gray-300 text-base"
                                autoFocus={true}
                            />
                        </View>
                        <FlatList
                            data={filteredOptions}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    onPress={() => handleSelect(item)}
                                    className="p-4 border-b border-gray-200"
                                >
                                    <Text className="text-base text-gray-800">{item.label}</Text>
                                </TouchableOpacity>
                            )}
                            ListEmptyComponent={
                                <View className="p-4 items-center">
                                    <Text className="text-gray-500">No results found.</Text>
                                </View>
                            }
                        />
                        <TouchableOpacity
                            onPress={() => setIsOpen(false)}
                            className="bg-gray-200 p-4 items-center"
                        >
                            <Text className="text-lg font-bold text-gray-700">Close</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </Modal>
        </View>
    );
};

export default CustomSearchableDropdown;
