import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Avatar from './Avatar';
import { Colors } from '../constants/theme';

export default function ConversationItem({ item, onPress }) {
  const lastMsg = item.lastMessage?.content || '暂无消息';
  const time = item.updatedAt
    ? new Date(item.updatedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <TouchableOpacity style={styles.item} onPress={onPress} activeOpacity={0.7}>
      <Avatar name={item.title} uri={item.avatar} size={50} />
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.time}>{time}</Text>
        </View>
        <View style={styles.bottomRow}>
          <Text style={styles.preview} numberOfLines={1}>{lastMsg}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export function ListItem({ icon, iconColor, title, subtitle, onPress, right }) {
  return (
    <TouchableOpacity style={styles.listItem} onPress={onPress} activeOpacity={0.7}>
      {icon && (
        <View style={[styles.listIcon, { backgroundColor: iconColor || Colors.primary }]}>
          <Ionicons name={icon} size={20} color="#fff" />
        </View>
      )}
      <View style={styles.listContent}>
        <Text style={styles.listTitle}>{title}</Text>
        {subtitle && <Text style={styles.listSubtitle} numberOfLines={1}>{subtitle}</Text>}
      </View>
      {right || <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
  },
  content: { flex: 1, marginLeft: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '600', color: Colors.text, flex: 1 },
  time: { fontSize: 12, color: Colors.textLight },
  bottomRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  preview: { fontSize: 14, color: Colors.textSecondary, flex: 1 },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  listIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  listContent: { flex: 1 },
  listTitle: { fontSize: 16, color: Colors.text },
  listSubtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
});
