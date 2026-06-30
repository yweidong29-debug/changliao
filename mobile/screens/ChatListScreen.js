import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import ConversationItem from '../components/ListItems';
import { api } from '../services/api';
import { onReceiveMessage } from '../services/socket';
import { formatLastMessage } from '../utils/helpers';
import { Colors } from '../constants/theme';
import { useAuth } from '../store/AuthContext';

export default function ChatListScreen({ navigation }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const data = await api.getConversations();
      setConversations(
        data.map((c) => ({
          ...c,
          lastMessage: c.lastMessage
            ? { ...c.lastMessage, content: formatLastMessage(c.lastMessage) }
            : c.lastMessage,
        }))
      );
    } catch (e) {
      Alert.alert('加载失败', e.message);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  useFocusEffect(
    useCallback(() => {
      const unsub = onReceiveMessage(() => load());
      return unsub;
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const filtered = conversations.filter((c) =>
    c.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>畅聊</Text>
        <View style={styles.headerActions}>
          {user?.role === 'admin' && (
            <TouchableOpacity onPress={() => navigation.navigate('CreateGroup')} style={styles.headerBtn}>
              <Ionicons name="people" size={24} color={Colors.primary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => navigation.navigate('AddFriend')}>
            <Ionicons name="add-circle" size={28} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={Colors.textLight} />
        <TextInput
          style={styles.searchInput}
          placeholder="搜索"
          placeholderTextColor={Colors.textLight}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ConversationItem
            item={item}
            onPress={() =>
              navigation.navigate('Chat', {
                convId: item.id,
                title: item.title,
                type: item.type,
                groupId: item.groupId,
              })
            }
          />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="chatbubbles-outline" size={64} color={Colors.textLight} />
            <Text style={styles.emptyText}>暂无聊天记录</Text>
            <Text style={styles.emptySub}>添加好友后开始聊天吧</Text>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 12,
    backgroundColor: Colors.white,
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: Colors.primary },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerBtn: { marginRight: 4 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 40,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 15, color: Colors.text },
  empty: { alignItems: 'center', marginTop: 100 },
  emptyText: { color: Colors.textLight, marginTop: 12, fontSize: 15 },
  emptySub: { color: Colors.textLight, marginTop: 4, fontSize: 13 },
});
