import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import api from '../api';

export default function EmployeeManagementScreen() {
    const [employees, setEmployees] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            setRefreshing(true);
            const res = await api.get('/admin/employees');
            setEmployees(res.data);
        } catch (e) {
            Alert.alert('Error', 'Failed to load employees.');
        } finally {
            setRefreshing(false);
        }
    };

    const toggleStatus = async (id, currentStatus) => {
        try {
            await api.patch(`/admin/employees/${id}/status`, !currentStatus, {
                 headers: { 'Content-Type': 'application/json' }
            });
            fetchEmployees();
        } catch (e) {
            Alert.alert('Error', 'Failed to update employee status.');
        }
    };

    const deleteEmployee = (id) => {
        Alert.alert('Delete Employee', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: async () => {
                await api.delete(`/admin/employees/${id}`);
                fetchEmployees();
            }}
        ]);
    };

    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.topRow}>
                <Text style={styles.name}>{item.name}</Text>
                <View style={[styles.statusDot, { backgroundColor: item.isActive ? '#28a745' : '#dc3545' }]} />
            </View>
            <Text style={styles.details}>Role: {item.role}</Text>
            <Text style={styles.details}>{item.email}</Text>
            <Text style={styles.details}>{item.mobile}</Text>

            <View style={styles.actions}>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#007bff' }]} onPress={() => toggleStatus(item.id, item.isActive)}>
                    <Text style={styles.btnText}>{item.isActive ? 'Disable' : 'Enable'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#dc3545' }]} onPress={() => deleteEmployee(item.id)}>
                    <Text style={styles.btnText}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={employees}
                renderItem={renderItem}
                keyExtractor={item => item.id.toString()}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchEmployees} />}
                contentContainerStyle={{ padding: 20 }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    card: { backgroundColor: '#fff', borderRadius: 12, padding: 18, marginBottom: 15, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3 },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    name: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    statusDot: { width: 10, height: 10, borderRadius: 5 },
    details: { fontSize: 13, color: '#666', marginBottom: 4 },
    actions: { flexDirection: 'row', marginTop: 12, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 12 },
    actionBtn: { flex: 1, padding: 10, borderRadius: 8, marginHorizontal: 5, alignItems: 'center' },
    btnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 }
});
