import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import api from '../api';

const NAVY = '#1a237e'; 

export default function AdminLeaveScreen() {
    const [pendingLeaves, setPendingLeaves] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchLeaves();
    }, []);

    const fetchLeaves = async () => {
        try {
            setRefreshing(true);
            const res = await api.get('/leave/pending');
            setPendingLeaves(res.data);
        } catch (e) {
            console.log("Admin Leave Err:", e.response?.data);
            Alert.alert('System Error', 'Unable to fetch pending leave requests.');
        } finally {
            setRefreshing(false);
        }
    };

    const handleAction = async (id, status) => {
        try {
            // FIX: Use JSON.stringify for [FromBody] string in .NET
            await api.patch(`/leave/${id}/status`, JSON.stringify(status), {
                 headers: { 'Content-Type': 'application/json' }
            });
            Alert.alert('Staff Update ✅', `Leave request has been ${status.toLowerCase()} successfully.`);
            fetchLeaves();
        } catch (e) {
            Alert.alert('Status Error', 'Failed to update leave status on server.');
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.topRow}>
                <View>
                    <Text style={styles.name}>{item.employee?.name || 'Staff Member'}</Text>
                    <Text style={styles.emailSub}>{item.employee?.email}</Text>
                </View>
                <View style={styles.typeBadge}>
                    <Text style={styles.typeTxt}>{item.leaveType}</Text>
                </View>
            </View>
            
            <View style={styles.dateBlock}>
                <Text style={styles.datesLabel}>REQUESTED PERIOD</Text>
                <Text style={styles.datesVal}>📅 {new Date(item.startDate).toLocaleDateString()} — {new Date(item.endDate).toLocaleDateString()}</Text>
            </View>

            <Text style={styles.reasonLabel}>EMPLOYEE REASON</Text>
            <Text style={styles.reasonTxt}>"{item.reason || 'No reason provided'}"</Text>

            <View style={styles.btnRow}>
                <TouchableOpacity style={[styles.btn, { backgroundColor: '#c62828' }]} onPress={() => handleAction(item.id, 'Rejected')}>
                    <Text style={styles.btnText}>REJECT ❌</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, { backgroundColor: '#2e7d32' }]} onPress={() => handleAction(item.id, 'Approved')}>
                    <Text style={styles.btnText}>APPROVE ✅</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>LEAVE HUB</Text>
                <Text style={styles.subtitle}>Supervisory Review Queue</Text>
            </View>
            <FlatList
                data={pendingLeaves}
                renderItem={renderItem}
                keyExtractor={item => item.id.toString()}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchLeaves} />}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>🏖️</Text>
                        <Text style={styles.emptyTxt}>Clean slate! No pending leaves to review.</Text>
                    </View>
                }
                contentContainerStyle={{ padding: 20, paddingBottom: 50 }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fcfcfc' },
    header: { padding: 25, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
    title: { fontSize: 22, fontWeight: '900', color: NAVY, letterSpacing: 1.5 },
    subtitle: { fontSize: 13, color: '#aaa', marginTop: 4, fontWeight: 'bold' },

    card: { backgroundColor: '#fff', borderRadius: 25, padding: 25, marginBottom: 20, elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, borderWidth: 1, borderColor: '#f0f0f0' },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
    name: { fontSize: 18, fontWeight: 'bold', color: NAVY },
    emailSub: { fontSize: 11, color: '#aaa', fontWeight: 'bold', marginTop: 2 },
    
    typeBadge: { backgroundColor: '#e3f2fd', paddingVertical: 6, paddingHorizontal: 15, borderRadius: 12 },
    typeTxt: { color: '#1976d2', fontWeight: '900', fontSize: 10, textTransform: 'uppercase' },

    dateBlock: { backgroundColor: '#f9f9f9', padding: 15, borderRadius: 15, marginBottom: 15 },
    datesLabel: { fontSize: 10, color: '#aaa', fontWeight: 'bold', marginBottom: 5 },
    datesVal: { fontSize: 14, color: NAVY, fontWeight: '700' },

    reasonLabel: { fontSize: 10, color: '#aaa', fontWeight: 'bold', marginBottom: 5, marginLeft: 5 },
    reasonTxt: { fontSize: 13, color: '#666', fontStyle: 'italic', marginBottom: 25, marginLeft: 5, lineHeight: 20 },

    btnRow: { flexDirection: 'row', justifyContent: 'space-between' },
    btn: { width: '48%', paddingVertical: 15, borderRadius: 15, alignItems: 'center', elevation: 2 },
    btnText: { color: '#fff', fontWeight: '900', fontSize: 13, letterSpacing: 1 },

    emptyContainer: { alignItems: 'center', marginTop: 80 },
    emptyIcon: { fontSize: 60, marginBottom: 20 },
    emptyTxt: { fontSize: 15, color: '#bbb', fontWeight: 'bold' }
});
