import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Animated, Alert } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const NAVY = '#1a237e'; 

export default function Sidebar({ visible, onClose, name, role, navigation }) {
    const handleLogout = () => {
        Alert.alert(
            'LOGOUT 🚪',
            'Are you sure you want to sign out?',
            [
                { text: 'Cancel', style: 'cancel' },
                { 
                    text: 'LOGOUT', 
                    onPress: async () => {
                        await SecureStore.deleteItemAsync('userToken');
                        onClose();
                        navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
                    } 
                }
            ]
        );
    };

    const navigateTo = (scr) => {
        onClose();
        navigation.navigate(scr);
    }

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <TouchableOpacity style={styles.dismissArea} activeOpacity={1} onPress={onClose} />
                
                <View style={styles.drawerCard}>
                    {/* Header like Paytm */}
                    <View style={styles.header}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarTxt}>{name ? name[0] : 'U'}</Text>
                        </View>
                        <Text style={styles.userName}>{name}</Text>
                        <Text style={styles.userRole}>{role} • SECURE TRACK</Text>
                    </View>

                    {/* Navigation Links */}
                    <View style={styles.menu}>
                        <SidebarLink label="🏠 MY DASHBOARD" onPress={() => navigateTo('Dashboard')} />
                        <SidebarLink label="🕒 WORK HISTORY" onPress={() => navigateTo('History')} />
                        <SidebarLink label="📄 LEAVE REQUESTS" onPress={() => navigateTo('Leave')} />
                        
                        {role === 'Admin' && (
                            <>
                            <View style={styles.adminDivider} />
                            <Text style={styles.adminLabel}>ADMIN CONTROLS</Text>
                            <SidebarLink label="🏢 TEAM ANALYTICS" onPress={() => navigateTo('AdminDashboard')} />
                            <SidebarLink label="➕ REGISTER STAFF" onPress={() => navigateTo('AdminAddEmployee')} />
                            <SidebarLink label="⚙️ OFFICE GEOSCAN" onPress={() => navigateTo('OfficeSettings')} />
                            </>
                        )}
                    </View>

                    {/* PAYTM STYLE LOGOUT */}
                    <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                        <Text style={styles.logoutTxt}>🔴 Sign Out Account</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

function SidebarLink({ label, onPress }) {
    return (
        <TouchableOpacity style={styles.link} onPress={onPress}>
            <Text style={styles.linkTxt}>{label}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', flexDirection: 'row' },
    dismissArea: { flex: 1 },
    drawerCard: { width: '80%', backgroundColor: '#fff', height: '100%', elevation: 20 },

    header: { backgroundColor: NAVY, padding: 30, paddingBottom: 40 },
    avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
    avatarTxt: { fontSize: 24, fontWeight: 'bold', color: NAVY },
    userName: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
    userRole: { fontSize: 11, color: '#ffc107', marginTop: 4, textTransform: 'uppercase', fontWeight: '800' },

    menu: { flex: 1, padding: 20 },
    link: { paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#f1f1f1' },
    linkTxt: { fontSize: 15, fontWeight: '700', color: '#333' },

    adminDivider: { height: 1.5, backgroundColor: '#eee', marginVertical: 20 },
    adminLabel: { fontSize: 10, color: '#aaa', fontWeight: '900', marginBottom: 5 },

    logoutBtn: { padding: 25, borderTopWidth: 1, borderTopColor: '#f1f1f1', backgroundColor: '#fcfcfc' },
    logoutTxt: { fontSize: 15, fontWeight: '900', color: '#d63031', letterSpacing: 1.5 }
});
