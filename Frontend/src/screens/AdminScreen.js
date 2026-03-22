import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, Platform, Dimensions } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import DateTimePicker from '@react-native-community/datetimepicker';
import api from '../api';

const NAVY = '#1a237e'; 
const { width } = Dimensions.get('window');

export default function AdminScreen() {
    const [lat, setLat] = useState('28.6139');
    const [lng, setLng] = useState('77.2090');
    const [radius, setRadius] = useState('100');
    const [startTime, setStartTime] = useState(new Date(0,0,0,9,0));
    const [endTime, setEndTime] = useState(new Date(0,0,0,18,0));
    const [showPicker, setShowPicker] = useState(null); 
    const [loading, setLoading] = useState(false);

    const [region, setRegion] = useState({
        latitude: 28.6139,
        longitude: 77.2090,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await api.get('/office');
            const l = parseFloat(res.data.latitude) || 28.6139;
            const ln = parseFloat(res.data.longitude) || 77.2090;
            
            setLat(l.toString());
            setLng(ln.toString());
            setRadius(res.data.radiusMeters?.toString() || '100');
            setRegion({ ...region, latitude: l, longitude: ln });

            if (res.data.startTime) {
                const [h, m] = res.data.startTime.split(':');
                setStartTime(new Date(0,0,0, parseInt(h), parseInt(m)));
            }
            if (res.data.endTime) {
                const [h, m] = res.data.endTime.split(':');
                setEndTime(new Date(0,0,0, parseInt(h), parseInt(m)));
            }
        } catch (e) {
            console.log("Fetch Error:", e.response?.data);
        }
    };

    const handleMapPress = (e) => {
        const { latitude, longitude } = e.nativeEvent.coordinate;
        setLat(latitude.toFixed(6));
        setLng(longitude.toFixed(6));
    };

    const handleSave = async () => {
        if (!lat || !lng || !radius) {
            Alert.alert('Missing Fields', 'Please select location on map and set radius.');
            return;
        }
        setLoading(true);
        try {
            // FORMAT: FORCE 24H (09:00, 18:30)
            const pad = (n) => n.toString().padStart(2, '0');
            const strStart = `${pad(startTime.getHours())}:${pad(startTime.getMinutes())}`;
            const strEnd = `${pad(endTime.getHours())}:${pad(endTime.getMinutes())}`;

            const payload = {
                Latitude: parseFloat(lat),
                Longitude: parseFloat(lng),
                RadiusMeters: parseFloat(radius),
                StartTime: strStart,
                EndTime: strEnd
            };
            await api.put('/office', payload);
            Alert.alert('Sync Success ✅', 'Office coordinates and corporate hours saved.');
        } catch (e) {
            let msg = 'Unknown Sync Error';
            if (e.response?.data) msg = typeof e.response.data === 'string' ? e.response.data : JSON.stringify(e.response.data);
            Alert.alert('Update Failed', msg);
        } finally {
            setLoading(false);
        }
    };

    const onTimeChange = (event, selectedDate) => {
        const mode = showPicker;
        setShowPicker(null);
        if (selectedDate) {
            if (mode === 'start') setStartTime(selectedDate);
            else setEndTime(selectedDate);
        }
    };

    const formatTime24 = (d) => {
        const h = d.getHours().toString().padStart(2, '0');
        const m = d.getMinutes().toString().padStart(2, '0');
        return `${h}:${m}`;
    };

    return (
        <ScrollView style={{ flex: 1, backgroundColor: '#fcfcfc' }} contentContainerStyle={{ paddingBottom: 50 }}>
            <View style={styles.header}>
                <Text style={styles.title}>OFFICE GEOSCAN</Text>
                <Text style={styles.subtitle}>Tap on Map to set Office Center</Text>
            </View>

            {/* INTERACTIVE MAP HUB */}
            <View style={styles.mapContainer}>
                <MapView
                    style={styles.map}
                    region={region}
                    onPress={handleMapPress}
                >
                    <Marker coordinate={{ latitude: parseFloat(lat), longitude: parseFloat(lng) }} title="Office Center" pinColor={NAVY} />
                </MapView>
                <View style={[styles.radiusOverlay, { width: parseFloat(radius)*2 || 50, height: parseFloat(radius)*2 || 50, borderRadius: parseFloat(radius) || 25 }]} pointerEvents="none" />
            </View>

            <View style={styles.card}>
                <View style={styles.coordRow}>
                    <View style={styles.coordBox}>
                        <Text style={styles.label}>Lat</Text>
                        <TextInput style={styles.miniInput} value={lat} onChangeText={setLat} keyboardType="numeric" />
                    </View>
                    <View style={styles.coordBox}>
                        <Text style={styles.label}>Lng</Text>
                        <TextInput style={styles.miniInput} value={lng} onChangeText={setLng} keyboardType="numeric" />
                    </View>
                </View>

                <Text style={styles.label}>Radius (Meters)</Text>
                <TextInput style={styles.input} value={radius} onChangeText={setRadius} keyboardType="numeric" placeholder="100" />

                <View style={styles.timeSection}>
                    <Text style={styles.label}>CORPORATE HOURS (24H)</Text>
                    <View style={styles.timeRow}>
                        <TouchableOpacity style={styles.timeBtn} onPress={() => setShowPicker('start')}>
                            <Text style={styles.timeVal}>{formatTime24(startTime)}</Text>
                            <Text style={styles.timeBtnSub}>START</Text>
                        </TouchableOpacity>
                        <View style={styles.line} />
                        <TouchableOpacity style={styles.timeBtn} onPress={() => setShowPicker('end')}>
                            <Text style={styles.timeVal}>{formatTime24(endTime)}</Text>
                            <Text style={styles.timeBtnSub}>END</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {showPicker && (
                    <DateTimePicker
                        value={showPicker === 'start' ? startTime : endTime}
                        mode="time"
                        is24Hour={true}
                        display="clock"
                        onChange={onTimeChange}
                    />
                )}

                <TouchableOpacity style={[styles.saveBtn, loading && { opacity: 0.6 }]} onPress={handleSave} disabled={loading}>
                    <Text style={styles.saveBtnTxt}>{loading ? 'SYNCING...' : 'PROTECT OFFICE ZONE'}</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    header: { padding: 25, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
    title: { fontSize: 22, fontWeight: '900', color: NAVY, letterSpacing: 1.5 },
    subtitle: { fontSize: 13, color: '#aaa', marginTop: 4, fontWeight: 'bold' },

    mapContainer: { height: 350, margin: 20, borderRadius: 30, overflow: 'hidden', elevation: 15, shadowColor: '#000', shadowOffset: { width:0, height:10 }, shadowOpacity:0.2, shadowRadius:10, justifyContent: 'center', alignItems: 'center' },
    map: { width: '100%', height: '100%' },
    radiusOverlay: { position: 'absolute', backgroundColor: 'rgba(26, 35, 126, 0.1)', borderWidth: 1, borderColor: NAVY, borderStyle: 'dashed' },

    card: { marginHorizontal: 20, backgroundColor: '#fff', padding: 25, borderRadius: 30, elevation: 5 },
    label: { fontSize: 11, fontWeight: '900', color: '#aaa', marginBottom: 8, marginTop: 15, textTransform: 'uppercase' },
    
    coordRow: { flexDirection: 'row', justifyContent: 'space-between' },
    coordBox: { flex: 0.48 },
    miniInput: { backgroundColor: '#f9f9f9', padding: 12, borderRadius: 12, fontSize: 13, fontWeight: 'bold', color: NAVY, borderBottomWidth: 2, borderColor: '#eee' },
    
    input: { backgroundColor: '#f9f9f9', padding: 15, borderRadius: 15, fontSize: 16, fontWeight: 'bold', color: NAVY, borderBottomWidth: 2, borderColor: '#eee' },

    timeSection: { marginTop: 10 },
    timeRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0f4ff', borderRadius: 20, padding: 10 },
    timeBtn: { flex: 1, alignItems: 'center', paddingVertical: 10 },
    timeVal: { fontSize: 20, fontWeight: '900', color: NAVY },
    timeBtnSub: { fontSize: 9, color: '#888', fontWeight: 'bold' },
    line: { width: 1, height: 40, backgroundColor: '#d1d9ff' },

    saveBtn: { backgroundColor: NAVY, paddingVertical: 22, borderRadius: 20, marginTop: 40, alignItems: 'center', elevation: 8 },
    saveBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 2 }
});
