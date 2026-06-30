import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import Avatar, { IconBox } from '../components/Avatar';
import { api } from '../services/api';
import { useAuth } from '../store/AuthContext';
import { Colors } from '../constants/theme';

export default function ContactsScreen({ navigation }) {
  const { user } = useAuth();
  const [friends, setFriends] = useState([]);
  const [groups, setGroups] = useState([]);
  const [search, setSearch] = useState('');
  const [showGroups, setShowGroups] = useState(false);

  const load = async () => {
    try {
      const [f, g] = await Promise.all([api.getFriends(), api.getMyGroups()]);
      setFriends(f);
      setGroups(g);
    } catch (e) {
      Alert.alert('加载失败', e.message);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const sections = [
    { title: '好友', data: friends.filter((f) => f.nickname?.includes(search) || f.phone?.includes(search)) },
    { title: '群聊', data: groups.filter((g) => g.name?.includes(search)) },
  ];

  const openGroup = async (group) => {
    try {
      const conv = await api.getGroupConversation(group._id || group.id);
      navigation.navigate('Chat', {
        convId: conv._id || conv.id,
        title: group.name,
        type: 'group',
        groupId: group._id || group.id,
      });
    } catch (e) {
      Alert.alert('提示', e.message);
    }
  };

  const startChat = async (friendId, name) => {
    try {
      const conv = await api.startPrivateChat(friendId);
      navigation.navigate('Chat', {
        convId: conv._id || conv.id,
        title: name,
        type: 'private',
      });
    } catch (e) {
      Alert.alert('提示', e.message);
    }
  };

  const handleGroupShortcut = () => {
    if (user?.role === 'admin') {
      navigation.navigate('CreateGroup');
    } else if (groups.length > 0) {
      setShowGroups(true);
    } else {
      navigation.navigate('DiscoverTab');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>通讯录</Text>
      </View>

      <View style={styles.quickActions}>
        <IconBox icon="person-add" color={Colors.orange} label="新的朋友" onPress={() => navigation.navigate('AddFriend')} />
        <IconBox icon="people" color={Colors.secondary} label="群聊" onPress={handleGroupShortcut} />
        <IconBox icon="compass" color={Colors.blue} label="发现群" onPress={() => navigation.navigate('DiscoverTab')} />
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={Colors.textLight} />
        <TextInput
          style={styles.searchInput}
          placeholder="搜索"
          value={search}
          onChangeText={setSearch}
          placeholderTextColor={Colors.textLight}
        />
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item, i) => item._id || item.id || String(i)}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.sectionHeader}>{title}</Text>
        )}
        renderItem={({ item, section }) => (
          <TouchableOpacity
            style={styles.contactItem}
            onPress={() => {
              if (section.title === '群聊') openGroup(item);
              else startChat(item._id || item.id, item.nickname);
            }}
          >
            <Avatar name={item.nickname || item.name} uri={item.avatar} size={44} />
            <Text style={styles.contactName}>{item.nickname || item.name}</Text>
            {item.role === 'admin' && (
              <View style={styles.adminBadge}>
                <Text style={styles.adminText}>管理员</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>暂无联系人，去添加好友吧</Text>}
      />

      <Modal visible={showGroups} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>我的群聊</Text>
            <FlatList
              data={groups}
              keyExtractor={(g) => String(g._id || g.id)}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.modalItem} onPress={() => { setShowGroups(false); openGroup(item); }}>
                  <Text>{item.name}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={styles.empty}>暂无群聊</Text>}
            />
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowGroups(false)}>
              <Text style={styles.modalCloseText}>关闭</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 56, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: Colors.white },
  headerTitle: { fontSize: 22, fontWeight: '700', color: Colors.text },
  quickActions: { flexDirection: 'row', backgroundColor: Colors.white, paddingVertical: 16, paddingHorizontal: 8, marginBottom: 8 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, marginHorizontal: 16, marginBottom: 8, borderRadius: 12, paddingHorizontal: 12, height: 40 },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 15, color: Colors.text },
  sectionHeader: { paddingHorizontal: 16, paddingVertical: 6, fontSize: 13, color: Colors.textSecondary, backgroundColor: Colors.background },
  contactItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: Colors.white, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border },
  contactName: { flex: 1, marginLeft: 12, fontSize: 16, color: Colors.text },
  adminBadge: { backgroundColor: 'rgba(108,92,231,0.1)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  adminText: { fontSize: 11, color: Colors.primary },
  empty: { textAlign: 'center', color: Colors.textLight, marginTop: 40 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '60%', padding: 16 },
  modalTitle: { fontSize: 17, fontWeight: '600', marginBottom: 12, textAlign: 'center' },
  modalItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border },
  modalClose: { paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  modalCloseText: { color: Colors.primary, fontSize: 16, fontWeight: '600' },
});
