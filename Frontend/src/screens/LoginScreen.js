import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image, KeyboardAvoidingView, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import api from '../api';

const NAVY = '#1a237e'; // Premium Navy Blue
const GOLD = '#ffc107'; // Gold Accent

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Empty Fields', 'Enter email and password.');
      return;
    }
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.token) {
        await SecureStore.setItemAsync('userToken', response.data.token);
        navigation.replace('Dashboard', { 
            role: response.data.role, 
            name: response.data.name 
        });
      }
    } catch (error) {
      const msg = error.response?.data || error.message;
      Alert.alert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.appName}>SECURE TRACK</Text>
        <Text style={styles.appSub}>Attendance Management System</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Please sign in to continue</Text>

        <TextInput
          style={styles.input}
          placeholder="Corporate Email"
          placeholderTextColor="#999"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#999"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.btn, loading && styles.btnDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.btnText}>{loading ? 'VERIFYING...' : 'SIGN IN'}</Text>
        </TouchableOpacity>

        {/* Removed Register Option based on Senior Dev guidance */}
      </View>

      <Text style={styles.footer}>© 2026 Admin Controlled System</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: NAVY, justifyContent: 'center', padding: 25 },
  header: { alignItems: 'center', marginBottom: 50 },
  appName: { fontSize: 36, fontWeight: '900', color: '#fff', letterSpacing: 2 },
  appSub: { fontSize: 13, color: GOLD, fontWeight: '600', letterSpacing: 1 },

  card: { backgroundColor: '#fff', padding: 30, borderRadius: 25, elevation: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 10 },
  title: { fontSize: 24, fontWeight: 'bold', color: NAVY, marginBottom: 5 },
  subtitle: { fontSize: 13, color: '#666', marginBottom: 25 },

  input: { backgroundColor: '#f5f7fa', padding: 16, borderRadius: 12, marginBottom: 15, fontSize: 15, borderWidth: 1, borderColor: '#eee' },
  btn: { backgroundColor: NAVY, paddingVertical: 18, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  btnDisabled: { backgroundColor: '#aaa' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 1 },

  footer: { position: 'absolute', bottom: 30, alignSelf: 'center', color: '#888', fontSize: 11, opacity: 0.7 }
});
