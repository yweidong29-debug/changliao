import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/theme';

export default function AboutScreen({ navigation }) {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.nav}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>关于畅聊</Text>
        <View style={{ width: 28 }} />
      </View>
      <LinearGradient colors={[Colors.primary, Colors.primaryLight]} style={styles.header}>
        <Ionicons name="chatbubbles" size={64} color="#fff" />
        <Text style={styles.name}>畅聊</Text>
        <Text style={styles.version}>Version 1.0.0</Text>
      </LinearGradient>
      <View style={styles.content}>
        <Text style={styles.desc}>
          畅聊是一款轻量级即时通讯应用，支持私聊、群聊、好友管理等功能。
        </Text>
        <Text style={styles.copy}>© 2026 畅聊团队</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 52,
    paddingHorizontal: 12,
    paddingBottom: 12,
    backgroundColor: Colors.white,
  },
  navTitle: { fontSize: 17, fontWeight: '600' },
  header: { alignItems: 'center', paddingVertical: 48 },
  name: { fontSize: 28, fontWeight: '700', color: '#fff', marginTop: 16 },
  version: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  content: { padding: 24 },
  desc: { fontSize: 15, color: Colors.textSecondary, lineHeight: 24 },
  copy: { fontSize: 13, color: Colors.textLight, marginTop: 32, textAlign: 'center' },
});
