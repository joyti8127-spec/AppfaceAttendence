import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Image } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import api from '../api';

const NAVY = '#1a237e'; 
const GOLD = '#ffc107'; 

export default function AttendanceScreen({ navigation, route }) {
  const { type } = route.params || { type: 'in' }; // 'in' or 'out'
  const [permission, requestPermission] = useCameraPermissions();
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef(null);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
          Alert.alert('Permission Error', 'Attendance requires GPS coordinates.');
          return;
      }
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    })();
  }, []);

  if (!permission) return <View style={styles.container}><ActivityIndicator color={NAVY}/></View>;
  if (!permission.granted) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.header}>Camera Required</Text>
        <Text style={styles.info}>Verification is needed for secure attendance.</Text>
        <TouchableOpacity style={styles.btnGold} onPress={requestPermission}>
          <Text style={styles.btnText}>GRANT ACCESS</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handlePunch = async () => {
    if (!location) {
        Alert.alert('GPS Wait', 'Loading your location...');
        return;
    }

    setLoading(true);
    try {
        // Face check only for Punch In (Corporate Policy)
        const photo = type === 'in' ? await cameraRef.current.takePictureAsync({ base64: true, quality: 0.1 }) : null;
        
        const payload = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            faceImageBase64: photo?.base64
        };

        const endpoint = type === 'in' ? '/attendance/punchin' : '/attendance/punchout';
        const response = await api.post(endpoint, payload);
        
        Alert.alert('Success ✅', response.data);
        navigation.navigate('Dashboard');
    } catch (e) {
        let msg = 'System Error';
        if (e.response?.data) msg = typeof e.response.data === 'string' ? e.response.data : JSON.stringify(e.response.data);
        Alert.alert('Attendance Alert', msg);
        navigation.navigate('Dashboard');
    } finally {
        setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.title}>{type === 'in' ? 'IDENTITY SCAN' : 'EXIT SCAN'}</Text>
        <Text style={styles.subtext}>{type === 'in' ? 'Faciai Identity & GeoScan' : 'Location Verification for Day-End'}</Text>
      </View>

      {type === 'in' ? (
        <View style={styles.cameraBox}>
            <CameraView style={styles.camera} facing="front" ref={cameraRef} />
            <View style={styles.scanLine} />
        </View>
      ) : (
        <View style={styles.lockedBox}>
            <Text style={styles.lockIcon}>📍</Text>
            <Text style={styles.lockText}>Ready for Secure Exit</Text>
            <Text style={styles.lockSub}>Location Signal Locked</Text>
        </View>
      )}

      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
            <Text style={styles.label}>Signal Status:</Text>
            <Text style={styles.value}>{location ? 'STRONG 📡' : 'SEARCHING...'}</Text>
        </View>
        <View style={styles.infoRow}>
            <Text style={styles.label}>Active Zone:</Text>
            <Text style={styles.value}>Office Geo-Fence</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity 
            style={[styles.punchBtn, type === 'out' ? {backgroundColor: '#c62828'} : null]} 
            disabled={loading} 
            onPress={handlePunch}
        >
            <Text style={styles.btnText}>
                {loading ? 'PROCESSING...' : (type === 'in' ? 'VERIFY & PUNCH IN' : 'CONFIRM PUNCH OUT')}
            </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fcfcfc', padding: 25 },
  topBar: { alignItems: 'center', marginBottom: 30 },
  header: { fontSize: 20, fontWeight: 'bold', color: NAVY, marginBottom: 10 },
  info: { textAlign: 'center', color: '#666', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: NAVY, letterSpacing: 1.5 },
  subtext: { fontSize: 13, color: '#aaa', marginTop: 4, fontWeight: 'bold' },

  cameraBox: { width: '100%', height: 400, borderRadius: 30, overflow: 'hidden', borderWidth: 8, borderColor: '#eee', backgroundColor: '#000' },
  camera: { flex: 1 },
  scanLine: { position: 'absolute', top: '50%', width: '100%', height: 2, backgroundColor: GOLD, opacity: 0.5 },

  lockedBox: { width: '100%', height: 250, borderRadius: 30, backgroundColor: '#f0f4ff', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#dee', borderStyle: 'dashed' },
  lockIcon: { fontSize: 55, marginBottom: 15 },
  lockText: { fontSize: 18, fontWeight: '900', color: NAVY },
  lockSub: { fontSize: 12, color: '#aaa', marginTop: 5, fontWeight: 'bold' },

  infoCard: { backgroundColor: '#fff', padding: 25, borderRadius: 25, marginTop: 25, elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  label: { fontSize: 12, color: '#888', fontWeight: '800', textTransform: 'uppercase' },
  value: { fontSize: 14, color: NAVY, fontWeight: '900' },

  footer: { position: 'absolute', bottom: 40, left: 25, right: 25 },
  punchBtn: { backgroundColor: NAVY, paddingVertical: 22, borderRadius: 20, alignItems: 'center', elevation: 10 },
  btnGold: { backgroundColor: GOLD, paddingHorizontal: 40, paddingVertical: 15, borderRadius: 15 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 2 },
});
