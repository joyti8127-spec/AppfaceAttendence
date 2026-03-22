import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api from '../api';
import Sidebar from '../components/Sidebar';

const NAVY = '#1a237e'; 

export default function DashboardScreen({ navigation, route }) {
    const { name, role } = route.params || { name: 'User', role: 'Employee' };
    const [attendanceStatus, setAttendanceStatus] = useState({ 
        punchedIn: false, 
        punchedOut: false, 
        todayStatus: 'Not Marked', 
        officeHours: '09:00 - 18:00' 
    });
    const [salaryInfo, setSalaryInfo] = useState({ totalEarnings: 0, daysPresent: 0, month: '-' });
    const [isSidebarVisible, setSidebarVisible] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    useFocusEffect(
        React.useCallback(() => {
            fetchData();
        }, [])
    );

    const fetchData = async () => {
        try {
            setRefreshing(true);
            const [statusRes, salaryRes] = await Promise.all([
                api.get('/attendance/status'),
                api.get('/report/my-salary')
            ]);
            setAttendanceStatus(statusRes.data);
            setSalaryInfo(salaryRes.data);
        } catch (e) {
            console.log("Dashboard Sync Error:", e.response?.data);
        } finally {
            setRefreshing(false);
        }
    };

    const handlePunch = () => {
        if (attendanceStatus.punchedIn && !attendanceStatus.punchedOut) {
            navigation.navigate('Attendance', { type: 'out' });
        } else if (!attendanceStatus.punchedIn) {
            navigation.navigate('Attendance', { type: 'in' });
        } else {
            Alert.alert('Day Completed ✅', 'You have already completed your attendance for today.');
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#fcfcfc' }}>
          <Sidebar visible={isSidebarVisible} onClose={() => setSidebarVisible(false)} name={name} role={role} navigation={navigation} />
          
          <ScrollView 
              style={styles.container} 
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchData} />}
          >
              <View style={styles.topHeader}>
                <TouchableOpacity style={styles.menuIconBox} onPress={() => setSidebarVisible(true)}>
                    <Text style={styles.menuIconImg}>🤴</Text>
                </TouchableOpacity>
                <View style={styles.headerInfo}>
                    <Text style={styles.welcome}>{name}</Text>
                    <Text style={styles.subtitle}>{role === 'Admin' ? 'Management Profile' : 'Employee Portal'}</Text>
                </View>
              </View>

              <TouchableOpacity 
                style={[
                    styles.mainActionCard, 
                    attendanceStatus.punchedIn && !attendanceStatus.punchedOut ? styles.punchOutCard : null,
                    attendanceStatus.punchedOut ? styles.completedCard : null
                ]} 
                onPress={handlePunch}
              >
                  <Text style={styles.actionTitle}>
                    {attendanceStatus.punchedIn && !attendanceStatus.punchedOut ? 'PUNCH OUT NOW' : 
                     attendanceStatus.punchedOut ? 'ATTENDANCE DONE' : 'PUNCH IN NOW'}
                  </Text>
                  <Text style={styles.actionSub}>Office Hours: {attendanceStatus.officeHours}</Text>
                  
                  <View style={styles.statusBadge}>
                      <Text style={styles.statusTxt}>Today: {attendanceStatus.todayStatus}</Text>
                  </View>
              </TouchableOpacity>

              {/* SALARY TRACKER CARD */}
              <View style={styles.salaryCard}>
                  <View style={styles.salaryTop}>
                      <Text style={styles.salaryMonth}>{salaryInfo.month}</Text>
                      <Text style={styles.salaryTitle}>ESTIMATED EARNINGS</Text>
                  </View>
                  <View style={styles.salaryBody}>
                      <Text style={styles.salaryAmount}>₹{salaryInfo.totalEarnings.toLocaleString()}</Text>
                      <View style={styles.salaryDetail}>
                          <Text style={styles.salaryLabel}>Days Worked</Text>
                          <Text style={styles.salaryVal}>{salaryInfo.daysPresent}</Text>
                      </View>
                  </View>
              </View>

              <View style={styles.statsPanel}>
                  <Text style={styles.panelTitle}>Quick Tools</Text>
                  <View style={styles.toolRow}>
                      <ToolButton label="Work History" icon="🕒" onPress={() => navigation.navigate('History')} />
                      <ToolButton label="Leaves" icon="📄" onPress={() => navigation.navigate('Leave')} />
                  </View>
              </View>

              {role === 'Admin' && (
                  <TouchableOpacity style={styles.adminBtn} onPress={() => navigation.navigate('AdminDashboard')}>
                      <Text style={styles.adminBtnTxt}>🏢 GO TO ADMIN CONSOLE</Text>
                  </TouchableOpacity>
              )}
              
              <View style={{ height: 100 }} />
          </ScrollView>
        </View>
    );
}

function ToolButton({ label, icon, onPress }) {
    return (
        <TouchableOpacity style={styles.toolBtn} onPress={onPress}>
            <Text style={styles.toolIcon}>{icon}</Text>
            <Text style={styles.toolLabel}>{label}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#fcfcfc', padding: 20 },
  topHeader: { flexDirection: 'row', alignItems: 'center', marginTop: 15, marginBottom: 35 },
  menuIconBox: { width: 45, height: 45, borderRadius: 25, backgroundColor: NAVY, justifyContent: 'center', alignItems: 'center', marginRight: 15, elevation: 5 },
  menuIconImg: { fontSize: 20 },
  headerInfo: { flex: 1 },
  welcome: { fontSize: 22, fontWeight: '900', color: NAVY },
  subtitle: { fontSize: 11, color: '#aaa', textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: '700' },

  mainActionCard: { backgroundColor: NAVY, padding: 35, borderRadius: 30, alignItems: 'center', marginBottom: 20, elevation: 12, shadowColor: NAVY, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 15 },
  punchOutCard: { backgroundColor: '#c62828' }, 
  completedCard: { backgroundColor: '#455a64' }, 

  actionTitle: { color: '#fff', fontSize: 22, fontWeight: '900', letterSpacing: 2 },
  actionSub: { color: '#ffffff88', fontSize: 13, marginTop: 5, fontWeight: 'bold' },
  statusBadge: { backgroundColor: '#ffffffbb', paddingHorizontal: 15, paddingVertical: 5, borderRadius: 20, marginTop: 20 },
  statusTxt: { color: NAVY, fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },

  salaryCard: { backgroundColor: '#fff', borderRadius: 25, padding: 20, marginBottom: 30, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, borderWidth: 1, borderColor: '#eee' },
  salaryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#f9f9f9', paddingBottom: 12 },
  salaryMonth: { fontSize: 12, color: '#888', fontWeight: 'bold' },
  salaryTitle: { fontSize: 10, color: NAVY, fontWeight: '900' },
  salaryBody: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 15 },
  salaryAmount: { fontSize: 32, fontWeight: 'bold', color: '#2e7d32' },
  salaryDetail: { alignItems: 'flex-end' },
  salaryLabel: { fontSize: 10, color: '#aaa', fontWeight: 'bold' },
  salaryVal: { fontSize: 18, fontWeight: 'bold', color: NAVY },

  statsPanel: { marginTop: 10 },
  panelTitle: { fontSize: 16, fontWeight: 'bold', color: NAVY, marginBottom: 15 },
  toolRow: { flexDirection: 'row', justifyContent: 'space-between' },
  toolBtn: { width: '48%', backgroundColor: '#fff', padding: 25, borderRadius: 25, alignItems: 'center', elevation: 4 },
  toolIcon: { fontSize: 24, marginBottom: 5 },
  toolLabel: { fontSize: 13, fontWeight: '800', color: '#555' },

  adminBtn: { backgroundColor: '#f0f4ff', paddingVertical: 20, borderRadius: 20, marginTop: 30, alignItems: 'center', borderStyle: 'dashed', borderWidth: 1.5, borderColor: NAVY },
  adminBtnTxt: { color: NAVY, fontSize: 14, fontWeight: '900', letterSpacing: 1 }
});
