import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl, Alert, Share } from 'react-native';
import api from '../api';
import Sidebar from '../components/Sidebar';

const NAVY = '#1a237e'; 

export default function AdminDashboardScreen({ navigation, route }) {
    const { name, role } = route.params || { name: 'Admin User', role: 'Admin' };
    const [summary, setSummary] = useState({ totalEmployees: 0, present: 0, late: 0, absent: 0, pendingLeaves: 0 });
    const [liveData, setLiveData] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [isSidebarVisible, setSidebarVisible] = useState(false);

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            setRefreshing(true);
            const [sumRes, liveRes] = await Promise.all([
                api.get('/admin/summary'),
                api.get('/admin/all-attendance')
            ]);
            setSummary(sumRes.data);
            setLiveData(liveRes.data);
        } catch (e) {
            console.log("Admin Dashboard Error:", e.response?.data);
        } finally {
            setRefreshing(false);
        }
    };

    const handleExport = async () => {
        try {
            const res = await api.get('/report/admin/export');
            // Since we get raw CSV, let's share it or show it
            Alert.alert('Report Ready 📊', 'Excel-compatible salary report generated for the current month.', [
                { text: 'Share/Download', onPress: () => Share.share({ message: res.data, title: 'Salary_Report.csv' }) },
                { text: 'Done' }
            ]);
        } catch (e) {
            Alert.alert('Export Failed', 'Unable to generate payroll report.');
        }
    };

    const formatTime = (time) => {
        if (!time) return 'ON DUTY 🟢';
        return new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#fcfcfc' }}>
          <Sidebar visible={isSidebarVisible} onClose={() => setSidebarVisible(false)} name={name} role={role} navigation={navigation} />

          <ScrollView 
              style={styles.container} 
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchAllData} />}
          >
              <View style={styles.topHeader}>
                <TouchableOpacity style={styles.menuIconBox} onPress={() => setSidebarVisible(true)}>
                    <Text style={styles.menuIconImg}>🤴</Text>
                </TouchableOpacity>
                <View style={styles.headerInfo}>
                    <Text style={styles.welcome}>{name}</Text>
                    <Text style={styles.subtitle}>Supervisory Control</Text>
                </View>
                <TouchableOpacity style={styles.exportBtnTop} onPress={handleExport}>
                    <Text style={styles.exportTxtTop}>📊 EXCEL</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.summaryGrid}>
                  <MetricBox label="Active Team" val={summary.totalEmployees || 0} color={NAVY} />
                  <MetricBox label="Present Today" val={summary.present || 0} color="#28a745" />
                  <MetricBox label="Late Login" val={summary.late || 0} color="#ffc107" />
                  
                  <TouchableOpacity 
                    style={[styles.metricBox, { borderColor: '#eb3b5a', borderWidth: summary.pendingLeaves > 0 ? 2 : 0 }]} 
                    onPress={() => navigation.navigate('AdminLeave')}
                  >
                        <Text style={[styles.metricVal, { color: '#eb3b5a' }]}>{summary.pendingLeaves || 0}</Text>
                        <Text style={styles.metricLabel}>Leaves Pending (Click to View)</Text>
                  </TouchableOpacity>
              </View>

              <Text style={styles.sectionTitle}>🕒 Live Management Monitor</Text>
              
              <View style={styles.liveCard}>
                  {liveData.length === 0 ? (
                      <Text style={styles.emptyTxt}>No live attendance activity for today.</Text>
                  ) : (
                      liveData.map((item, index) => (
                          <View key={item.id || index} style={styles.teamRow}>
                              <View style={styles.nameCol}>
                                  <Text style={styles.teamName} numberOfLines={1}>{item.employeeName}</Text>
                                  <Text style={[styles.statusTxt, { color: getStatusColor(item.status) }]}>{item.status}</Text>
                              </View>
                              <View style={styles.timeCol}>
                                  <Text style={styles.timeVal}>IN: {formatTime(item.punchInTime)}</Text>
                                  <Text style={styles.timeVal}>OUT: {formatTime(item.punchOutTime)}</Text>
                              </View>
                          </View>
                      ))
                  )}
              </View>

              <View style={{ height: 100 }} />
          </ScrollView>

          <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AdminAddEmployee')}>
              <Text style={styles.fabTxt}>➕ Register New Staff Member</Text>
          </TouchableOpacity>
        </View>
    );
}

function MetricBox({ label, val, color }) {
    return (
        <View style={styles.metricBox}>
            <Text style={[styles.metricVal, { color }]}>{val}</Text>
            <Text style={styles.metricLabel}>{label}</Text>
        </View>
    );
}

const getStatusColor = (s) => s === 'Present' ? '#28a745' : s === 'Late' ? '#f39c12' : '#999';

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    topHeader: { flexDirection: 'row', alignItems: 'center', marginTop: 15, marginBottom: 35 },
    menuIconBox: { width: 45, height: 45, borderRadius: 25, backgroundColor: NAVY, justifyContent: 'center', alignItems: 'center', marginRight: 15, elevation: 5 },
    menuIconImg: { fontSize: 20 },
    headerInfo: { flex: 1 },
    welcome: { fontSize: 22, fontWeight: '900', color: NAVY },
    subtitle: { fontSize: 11, color: '#aaa', textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: '700' },

    exportBtnTop: { backgroundColor: '#e8f5e9', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: '#2e7d32' },
    exportTxtTop: { color: '#2e7d32', fontWeight: '900', fontSize: 10 },

    summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 25 },
    metricBox: { width: '48%', backgroundColor: '#fff', padding: 22, borderRadius: 25, elevation: 4, marginBottom: 15, alignItems: 'center', shadowColor: '#000', shadowOffset: { width:0, height:2 }, shadowOpacity:0.1, shadowRadius:4 },
    metricVal: { fontSize: 30, fontWeight: 'bold' },
    metricLabel: { fontSize: 11, color: '#888', fontWeight: 'bold', marginTop: 5, textAlign: 'center' },

    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: NAVY, marginBottom: 15, marginLeft: 5 },
    liveCard: { backgroundColor: '#fff', borderRadius: 30, padding: 20, elevation: 6, shadowColor: '#000', shadowOffset: { width:0, height:4 }, shadowOpacity:0.05, shadowRadius:10, marginBottom: 30 },
    teamRow: { flexDirection: 'row', paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#f1f1f1', alignItems: 'center' },
    nameCol: { flex: 2 },
    teamName: { fontSize: 15, fontWeight: 'bold', color: '#333' },
    statusTxt: { fontSize: 10, fontWeight: '800', marginTop: 3, textTransform: 'uppercase' },
    timeCol: { flex: 2, alignItems: 'flex-end' },
    timeVal: { fontSize: 12, color: '#444', fontWeight: 'bold', marginBottom: 2 },

    emptyTxt: { textAlign: 'center', marginVertical: 35, color: '#bbb', fontStyle: 'italic' },

    fab: { position: 'absolute', bottom: 30, left: 20, right: 20, backgroundColor: NAVY, padding: 20, borderRadius: 25, alignItems: 'center', elevation: 12, shadowColor: NAVY, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 10 },
    fabTxt: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 1.5 }
});
