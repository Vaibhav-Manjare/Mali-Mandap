import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Svg, Path } from 'react-native-svg';

const ChevronLeftIcon = () => (
    <Svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <Path d="M15 19.9201L8.47997 13.4001C7.70997 12.6301 7.70997 11.3701 8.47997 10.6001L15 4.08008" stroke="#4B5563" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
);

const ChevronRightIcon = () => (
    <Svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <Path d="M8.91016 4.07992L15.4302 10.5999C16.2002 11.3699 16.2002 12.6299 15.4302 13.3999L8.91016 19.9199" stroke="#4B5563" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
);

const Pagination = ({ page, totalPages, onPageChange }) => {
    if (totalPages <= 1) {
        return null;
    }

    return (
        <View className="flex-row justify-center items-center p-4">
            <TouchableOpacity
                onPress={() => onPageChange(page - 1)}
                disabled={page === 0}
                className={`p-2 rounded-md ${page === 0 ? 'opacity-50' : 'bg-gray-200'}`}
            >
                <ChevronLeftIcon />
            </TouchableOpacity>

            <Text className="text-lg font-semibold text-gray-700 mx-4">
                Page {page + 1} of {totalPages}
            </Text>

            <TouchableOpacity
                onPress={() => onPageChange(page + 1)}
                disabled={page + 1 >= totalPages}
                className={`p-2 rounded-md ${page + 1 >= totalPages ? 'opacity-50' : 'bg-gray-200'}`}
            >
                <ChevronRightIcon />
            </TouchableOpacity>
        </View>
    );
};

export default Pagination;
