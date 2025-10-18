import { Stack } from 'expo-router';

const AuthLayout = () => {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="home" />
      <Stack.Screen name="addAttendance" />
      <Stack.Screen name="addVendorAttendance" />
      <Stack.Screen name="vendorAttendanceList" />
      <Stack.Screen name="LedgerList" />
      <Stack.Screen name="ledgerView" />
    </Stack>
  );
};

export default AuthLayout;
