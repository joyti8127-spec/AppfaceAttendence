import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl, Alert, TextInput } from 'react-native';
import api from '../api';

export default function LeaveScreen() {
    const [leaves, setLeaves] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [leaveType, setLeaveType] = useState('Sick');
    const [reason, setReason] = useState('');
    const [dates, setDates] = useState({ start: new Date().toISOString().split('T')[0], end: new Date().toISOString().split('T')[0] });

    useEffect(() => {
        fetchLeaves();
    }, []);

    const fetchLeaves = async () => {
        try {
            setRefreshing(true);
            const res = await api.get('/leave/my');
            setLeaves(res.data);
        } catch (e) {
            Alert.alert('Error', 'Failed to fetch leaves.');
        } finally {
            setRefreshing(false);
        }
    };

    const submitLeave = async () => {
        if (!reason) {
            Alert.alert('Error', 'Reason is required.');
            return;
        }
        try {
            await api.post('/leave/request', {
                leaveType,
                startDate: dates.start,
                endDate: dates.end,
                reason
            });
            Alert.alert('Success', 'Leave request submitted.');
            setReason('');
            fetchLeaves();
        } catch (e) {
            Alert.alert('Failed', 'Error submitting leave.');
        }
    };

    return (
        <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchLeaves} />}>
            <View style={styles.card}>
                <Text style={styles.cardTitle}>New Leave Request</Text>
                
                <Text style={styles.label}>Leave Type</Text>
                <View style={styles.typeRow}>
                    {['Sick', 'Casual', 'Paid'].map(t => (
                        <TouchableOpacity key={t} style={[styles.typeBtn, leaveType === t && styles.activeType]} onPress={() => setLeaveType(t)}>
                            <Text style={[styles.typeBtnTxt, leaveType === t && styles.activeTypeTxt]}>{t}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={styles.label}>Reason</Text>
                <TextInput style={[styles.input, { height: 80 }]} multiline value={reason} onChangeText={setReason} placeholder="Explain why you need leave..." />

                <TouchableOpacity style={styles.submitBtn} onPress={submitLeave}>
                    <Text style={styles.submitBtnTxt}>Submit Request</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>My Requests History</Text>
            {leaves.map(l => (
                <View key={l.id} style={styles.leaveCard}>
                    <View style={styles.leaveHeader}>
                        <Text style={styles.leaveType}>{l.leaveType}</Text>
                        <Text style={[styles.leaveStatus, { color: getStatusColor(l.status) }]}>{l.status}</Text>
                    </View>
                    <Text style={styles.leaveDate}>📅 {new Date(l.startDate).toLocaleDateString()} - {new Date(l.endDate).toLocaleDateString()}</Text>
                    <Text style={styles.leaveReason}>💬 {l.reason}</Text>
                </View>
            ))}
        </ScrollView>
    );
}

const getStatusColor = (s) => {
    if (s === 'Approved') return '#28a745';
    if (s === 'Rejected') return '#dc3545';
    return '#ffc107';
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
    card: { backgroundColor: '#fff', padding: 20, borderRadius: 15, elevation: 3, marginBottom: 30 },
    cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
    label: { fontSize: 14, color: '#666', marginBottom: 8 },
    typeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
    typeBtn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10, backgroundColor: '#eee', width: '30%', alignItems: 'center' },
    activeType: { backgroundColor: '#007bff' },
    typeBtnTxt: { color: '#333', fontWeight: 'bold' },
    activeTypeTxt: { color: '#fff' },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, marginBottom: 15, fontSize: 16, backgroundColor: '#fafafa' },
    submitBtn: { backgroundColor: '#28a745', padding: 16, borderRadius: 12, alignItems: 'center' },
    submitBtnTxt: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#333' },
    leaveCard: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 2 },
    leaveHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
    leaveType: { fontWeight: 'bold', fontSize: 16, color: '#333' },
    leaveStatus: { fontWeight: 'bold', fontSize: 14 },
    leaveDate: { fontSize: 13, color: '#666', marginBottom: 4 },
    leaveReason: { fontSize: 13, color: '#888', fontStyle: 'italic' }
});
