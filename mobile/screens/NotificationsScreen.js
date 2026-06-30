import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../services/api';
import { Colors } from '../constants/theme';

const TYPE_CONFIG = {
  system: { icon: 'megaphone', color: Colors.primary },
  friend_request: { icon: 'person-add', color: Colors.orange },
  group_invite: { icon: 'people', color: Colors.secondary },
  message: { icon: 'chatbubble', color: Colors.blue },
  like: { icon: 'heart', color: '#E74C3C' },
};

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data);
    } catch (e) {
      Alert.alert('加载失败', e.message);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const handleTap = async (item) => {
    try {
      if (!item.read) {
        await api.markNotificationRead(item._id);
        setNotifications((prev) =>
          prev.map((n) => (n._id === item._id ? { ...n, read: true } : n))
        );
      }
      if (item.type === 'friend_request') {
        navigation.navigate('AddFriend');
      } else if (item.type === 'group_invite' && item.meta?.groupId) {
        navigation.navigate('GroupManage', {
          groupId: item.meta.groupId,
          title: item.title || '群管理',
        });
      } else if (item.type === 'message' && item.meta?.convId) {
        navigation.navigate('Chat', {
          convId: item.meta.convId,
          title: item.meta.title || item.title,
          type: item.meta.type || 'private',
          groupId: item.meta.groupId,
        });
      }
    } catch (e) {
      Alert.alert('操作失败', e.message);
    }
  };

  const markAllRead = async () => {
    await api.markAllNotificationsRead();
    load();
  };

  const renderItem = ({ item }) => {
    const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.system;
    const time = new Date(item.createdAt).toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    return (
      <TouchableOpacity style={styles.item} activeOpacity={0.7} onPress={() => handleTap(item)}>
        <View style={[styles.iconWrap, { backgroundColor: `${config.color}15` }]}>
          <Ionicons name={config.icon} size={22} color={config.color} />
        </View>
        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.time}>{time}</Text>
          </View>
          <Text style={styles.body} numberOfLines={2}>{item.content}</Text>
        </View>
        {!item.read && <View style={styles.dot} />}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>消息通知</Text>
        <TouchableOpacity onPress={markAllRead}>
          <Text style={styles.markAll}>全部已读</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={48} color={Colors.textLight} />
            <Text style={styles.emptyText}>暂无通知</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 52,
    paddingHorizontal: 12,
    paddingBottom: 12,
    backgroundColor: Colors.white,
  },
  headerTitle: { fontSize: 17, fontWeight: '600' },
  markAll: { color: Colors.primary, fontSize: 14 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  iconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1, marginLeft: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between' },
  title: { fontSize: 15, fontWeight: '600', color: Colors.text },
  time: { fontSize: 12, color: Colors.textLight },
  body: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.danger, marginLeft: 8 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { color: Colors.textLight, marginTop: 12 },
});
