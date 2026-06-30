import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/theme';

const COLORS = ['#6C5CE7', '#A29BFE', '#2ECC71', '#3498DB', '#E74C3C', '#F39C12'];

export default function Avatar({ uri, name, size = 48, style }) {
  const initial = (name || '?')[0];
  const colorIndex = (name || '').charCodeAt(0) % COLORS.length;

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[{ width: size, height: size, borderRadius: size / 2 }, style]}
      />
    );
  }

  return (
    <View
      style={[
        styles.placeholder,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: COLORS[colorIndex] },
        style,
      ]}
    >
      <Text style={[styles.initial, { fontSize: size * 0.4 }]}>{initial}</Text>
    </View>
  );
}

export function IconBox({ icon, color, label, onPress }) {
  const { TouchableOpacity } = require('react-native');
  return (
    <TouchableOpacity style={styles.iconBox} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.iconCircle, { backgroundColor: color }]}>
        <Ionicons name={icon} size={24} color="#fff" />
      </View>
      <Text style={styles.iconLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  initial: { color: '#fff', fontWeight: '600' },
  iconBox: { alignItems: 'center', flex: 1 },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  iconLabel: { fontSize: 12, color: Colors.textSecondary },
});
