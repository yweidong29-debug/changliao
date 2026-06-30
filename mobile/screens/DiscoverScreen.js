import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import Avatar from '../components/Avatar';
import { api } from '../services/api';
import { Colors } from '../constants/theme';

export default function DiscoverScreen({ navigation }) {
  const [groups, setGroups] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const data = await api.getAllGroups();
      setGroups(data);
    } catch (e) {
      console.error(e);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const joinGroup = async (group) => {
    if (group.isMember) {
      try {
        const conv = await api.getGroupConversation(group.id);
        navigation.navigate('Chat', {
          convId: conv._id || conv.id,
          title: group.name,
          type: 'group',
          groupId: group.id,
        });
      } catch (e) {
        Alert.alert('提示', e.message);
      }
      return;
    }
    if (group.isPending) {
      Alert.alert('提示', '入群申请已提交，请等待审核');
      return;
    }
    Alert.alert('加入群聊', `申请加入「${group.name}」？`, [
      { text: '取消' },
      {
        text: '申请',
        onPress: async () => {
          try {
            await api.joinGroup(group.id);
            Alert.alert('成功', '入群申请已提交，等待管理员审核');
            load();
          } catch (e) {
            Alert.alert('失败', e.message);
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>发现</Text>
      </View>

      <TouchableOpacity
        style={styles.banner}
        onPress={() => navigation.navigate('AddFriend')}
      >
        <Ionicons name="person-add" size={24} color={Colors.primary} />
        <Text style={styles.bannerText}>添加好友，开始畅聊</Text>
        <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>群聊广场</Text>
      <FlatList
        data={groups}
        keyExtractor={(item) => String(item.id)}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={async () => {
            setRefreshing(true);
            await load();
            setRefreshing(false);
          }} />
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.groupItem} onPress={() => joinGroup(item)}>
            <Avatar name={item.name} size={48} />
            <View style={styles.groupInfo}>
              <Text style={styles.groupName}>{item.name}</Text>
              <Text style={styles.groupMeta}>
                {item.memberCount} 人 · 群主 {item.owner?.nickname}
              </Text>
            </View>
            <View style={[styles.badge, item.isMember && styles.badgeJoined]}>
              <Text style={styles.badgeText}>
                {item.isMember ? '进入' : item.isPending ? '审核中' : '申请加入'}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>暂无群聊，管理员创建后会显示在这里</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 56, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: Colors.white },
  headerTitle: { fontSize: 22, fontWeight: '700', color: Colors.text },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    margin: 16,
    padding: 16,
    borderRadius: 16,
    gap: 12,
  },
  bannerText: { flex: 1, fontSize: 15, color: Colors.text },
  sectionTitle: { paddingHorizontal: 16, paddingBottom: 8, fontSize: 13, color: Colors.textSecondary },
  groupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  groupInfo: { flex: 1, marginLeft: 12 },
  groupName: { fontSize: 16, fontWeight: '600', color: Colors.text },
  groupMeta: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  badge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeJoined: { backgroundColor: Colors.secondary },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  empty: { textAlign: 'center', color: Colors.textLight, marginTop: 40, paddingHorizontal: 24 },
});
