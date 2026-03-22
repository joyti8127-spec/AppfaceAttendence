import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import api from '../api';

const NAVY = '#1a237e'; 

export default function AdminAddEmployeeScreen({ navigation }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [mobile, setMobile] = useState('');
    const [password, setPassword] = useState('');
    const [salary, setSalary] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAdd = async () => {
        // VALIDATION: Ensure no empty or invalid fields
        if (!name || !email || !mobile || !password || !salary) {
            Alert.alert('Missing Info', 'Please fill in all fields.');
            return;
        }

        const parsedSalary = parseFloat(salary);
        if (isNaN(parsedSalary)) {
            Alert.alert('Error', 'Please enter a valid salary amount.');
            return;
        }

        setLoading(true);
        try {
            const payload = { 
                Name: name, 
                Email: email, 
                Mobile: mobile, 
                Password: password,
                SalaryPerDay: parsedSalary
            };
            await api.post('/admin/employees', payload);
            Alert.alert('Success ✅', `${name} is now registered!`);
            navigation.goBack();
        } catch (e) {
            console.log("Add Error:", e.response?.data);
            Alert.alert('Registration Failed', e.response?.data || "Email might already exist.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>NEW STAFF PORTAL</Text>
                <Text style={styles.info}>Create a permanent employee account</Text>
            </View>

            <View style={styles.formCard}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput style={styles.input} placeholder="e.g. Rahul Kumar" value={name} onChangeText={setName} />

                <Text style={styles.label}>Email Address</Text>
                <TextInput style={styles.input} placeholder="rahul@company.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />

                <Text style={styles.label}>Mobile Number</Text>
                <TextInput style={styles.input} placeholder="+91 88xxx-xxxxx" value={mobile} onChangeText={setMobile} keyboardType="phone-pad" maxLength={15} />

                <Text style={styles.label}>Salary per Day (₹)</Text>
                <TextInput style={styles.input} placeholder="1200" value={salary} onChangeText={setSalary} keyboardType="numeric" />

                <Text style={styles.label}>Initial Password</Text>
                <TextInput style={styles.input} placeholder="Set a temporary password" value={password} onChangeText={setPassword} secureTextEntry />

                <TouchableOpacity 
                    style={[styles.btn, loading && styles.btnDisabled]} 
                    disabled={loading}
                    onPress={handleAdd}
                >
                    <Text style={styles.btnText}>{loading ? 'CREATING PROFILE...' : 'REGISTER EMPLOYEE'}</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flexGrow: 1, padding: 25, backgroundColor: '#f9fafb' },
    header: { marginBottom: 30 },
    title: { fontSize: 22, fontWeight: 'bold', color: NAVY, letterSpacing: 1.5 },
    info: { fontSize: 13, color: '#666', marginTop: 5 },

    formCard: { backgroundColor: '#fff', padding: 25, borderRadius: 30, elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10 },
    label: { fontSize: 13, fontWeight: '800', color: NAVY, marginBottom: 8, marginTop: 15, textTransform: 'uppercase' },
    input: { backgroundColor: '#fcfcfc', borderBottomWidth: 2, borderColor: '#eee', paddingHorizontal: 15, paddingVertical: 12, fontSize: 16, borderRadius: 10 },

    btn: { backgroundColor: NAVY, paddingVertical: 20, borderRadius: 16, marginTop: 35, alignItems: 'center' },
    btnDisabled: { backgroundColor: '#aaa' },
    btnText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 1 }
});
