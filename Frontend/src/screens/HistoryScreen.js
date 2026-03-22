import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import api from '../api';

export default function HistoryScreen() {
    const [history, setHistory] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            setRefreshing(true);
            const res = await api.get('/attendance/history');
            setHistory(res.data);
        } catch (e) {
            Alert.alert('Error', 'Failed to fetch attendance history.');
        } finally {
            setRefreshing(false);
        }
    };

    const renderItem = ({ item }) => {
        const dateStr = new Date(item.date).toLocaleDateString();
        const punchIn = item.punchInTime ? new Date(item.punchInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--';
        const punchOut = item.punchOutTime ? new Date(item.punchOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--';

        return (
            <View style={styles.recordCard}>
                <View style={styles.recordHeader}>
                    <Text style={styles.recordDate}>{dateStr}</Text>
                    <View style={[styles.badge, { backgroundColor: getStatusColor(item.status) }]}>
                        <Text style={styles.badgeText}>{item.status}</Text>
                    </View>
                </View>
                <View style={styles.recordBody}>
                    <View style={styles.timeBox}>
                        <Text style={styles.timeLabel}>In</Text>
                        <Text style={styles.timeValue}>{punchIn}</Text>
                    </View>
                    <View style={styles.timeBox}>
                        <Text style={styles.timeLabel}>Out</Text>
                        <Text style={styles.timeValue}>{punchOut}</Text>
                    </View>
                    <View style={styles.timeBox}>
                        <Text style={styles.timeLabel}>Hours</Text>
                        <Text style={styles.timeValue}>{item.totalWorkingHours || '0.0'}</Text>
                    </View>
                </View>
                {item.isMissedPunchOut && <Text style={styles.missedTxt}>⚠️ Missed Punch Out</Text>}
            </View>
        );
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Present': return '#28a745';
            case 'Absent': return '#dc3545';
            case 'Late': return '#ffc107';
            case 'Half Day': return '#e67e22';
            default: return '#ccc';
        }
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={history}
                renderItem={renderItem}
                keyExtractor={item => item.id.toString()}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchHistory} />}
                ListEmptyComponent={<Text style={styles.emptyTxt}>No attendance records found yet.</Text>}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 15, backgroundColor: '#f0f2f5' },
    recordCard: { backgroundColor: '#fff', borderRadius: 12, padding: 15, marginBottom: 12, elevation: 1 },
    recordHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 8 },
    recordDate: { fontSize: 16, fontWeight: 'bold', color: '#333' },
    badge: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 20 },
    badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
    recordBody: { flexDirection: 'row', justifyContent: 'space-between' },
    timeBox: { alignItems: 'center', width: '30%' },
    timeLabel: { fontSize: 12, color: '#999', marginBottom: 4 },
    timeValue: { fontSize: 15, fontWeight: 'bold', color: '#444' },
    missedTxt: { color: '#dc3545', fontSize: 12, fontWeight: 'bold', marginTop: 10, textAlign: 'center' },
    emptyTxt: { textAlign: 'center', marginTop: 50, color: '#999' }
});
