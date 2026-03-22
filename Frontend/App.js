import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import AttendanceScreen from './src/screens/AttendanceScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import LeaveScreen from './src/screens/LeaveScreen';
import AdminDashboardScreen from './src/screens/AdminDashboardScreen';
import AdminAddEmployeeScreen from './src/screens/AdminAddEmployeeScreen';
import OfficeSettingsScreen from './src/screens/AdminScreen';
import AdminLeaveScreen from './src/screens/AdminLeaveScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ 
          headerStyle: {backgroundColor:'#1a237e'}, 
          headerTintColor:'#fff',
          headerTitleStyle: {fontWeight:'900', letterSpacing:1}
      }}>
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        
        {/* Main Application Core */}
        <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: '📊 ATTENDANCE HUB' }} />
        <Stack.Screen name="Attendance" component={AttendanceScreen} options={{ title: 'IDENTITY SCAN' }} />
        <Stack.Screen name="History" component={HistoryScreen} options={{ title: '🕒 WORK LOGS' }} />
        <Stack.Screen name="Leave" component={LeaveScreen} options={{ title: '📄 LEAVE CONSOLE' }} />
        
        {/* Admin Section */}
        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} options={{ title: '🏢 MANAGEMENT HUB' }} />
        <Stack.Screen name="AdminAddEmployee" component={AdminAddEmployeeScreen} options={{ title: 'NEW STAFF' }} />
        <Stack.Screen name="AdminLeave" component={AdminLeaveScreen} options={{ title: '📋 LEAVE REVIEW' }} />
        <Stack.Screen name="OfficeSettings" component={OfficeSettingsScreen} options={{ title: '⚙️ GEOSCAN' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
