import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import * as SecureStore from 'expo-secure-store';

const NAVY = '#1a237e'; 

export default function CustomDrawerContent(props) {
    const { name, role } = props.params || { name: 'Staff User', role: 'Employee' };

    const handleLogout = () => {
        Alert.alert(
            'LOGOUT 🚪',
            'Are you sure you want to sign out from your corporate account?',
            [
                { text: 'Cancel', style: 'cancel' },
                { 
                    text: 'LOGOUT', 
                    style: 'destructive', 
                    onPress: async () => {
                        await SecureStore.deleteItemAsync('userToken');
                        props.navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
                    } 
                }
            ]
        );
    };

    return (
        <View style={{ flex: 1 }}>
            <DrawerContentScrollView {...props} contentContainerStyle={{ backgroundColor: NAVY }}>
                <View style={styles.profileBox}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarTxt}>{name[0]}</Text>
                    </View>
                    <Text style={styles.name}>{name}</Text>
                    <Text style={styles.role}>{role} • SECURE TRACK</Text>
                </View>
                <View style={styles.listContainer}>
                    <DrawerItemList {...props} />
                </View>
            </DrawerContentScrollView>

            {/* PAYTM STYLE LOGOUT BUTTON */}
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <Text style={styles.logoutTxt}>🔴 Sign Out Account</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    profileBox: { padding: 30, paddingBottom: 40 },
    avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
    avatarTxt: { fontSize: 24, fontWeight: 'bold', color: NAVY },
    name: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
    role: { fontSize: 11, color: '#ffc107', marginTop: 4, textTransform: 'uppercase', fontWeight: '800' },
    
    listContainer: { flex: 1, backgroundColor: '#fff', paddingTop: 10 },

    logoutBtn: { padding: 20, borderTopWidth: 1, borderTopColor: '#f1f1f1', backgroundColor: '#fff' },
    logoutTxt: { fontSize: 15, fontWeight: '900', color: '#d63031', letterSpacing: 1 }
});
