import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Text,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import ChatBubble from '../components/ChatBubble';
import ChatInput from '../components/ChatInput';
import { api, uploadImage } from '../services/api';
import { joinRoom, leaveRoom, onReceiveMessage, onGroupUpdated } from '../services/socket';
import { useAuth } from '../store/AuthContext';
import { appendMessage, sameUserId } from '../utils/helpers';
import { Colors } from '../constants/theme';

const PAGE_SIZE = 30;

export default function ChatScreen({ route, navigation }) {
  const { convId, title, type, groupId } = route.params;
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [memberCount, setMemberCount] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const [canSpeak, setCanSpeak] = useState(true);
  const [chatTitle, setChatTitle] = useState(title);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [initialLoaded, setInitialLoaded] = useState(false);
  const flatListRef = useRef(null);
  const shouldScrollEnd = useRef(true);
  const myId = user?.id || user?._id;

  const loadMessages = async (pageNum = 1, prepend = false) => {
    try {
      const data = await api.getMessages(convId, pageNum);
      if (prepend) {
        setMessages((prev) => {
          const ids = new Set(prev.map((m) => String(m._id || m.id)));
          const older = data.filter((m) => !ids.has(String(m._id || m.id)));
          return [...older, ...prev];
        });
      } else {
        setMessages(data);
        shouldScrollEnd.current = true;
      }
      setHasMore(data.length >= PAGE_SIZE);
      setPage(pageNum);
    } catch (e) {
      if (!prepend) Alert.alert('加载失败', e.message);
    } finally {
      if (!prepend) setInitialLoaded(true);
    }
  };

  const loadMoreHistory = async () => {
    if (loadingMore || !hasMore || !initialLoaded) return;
    setLoadingMore(true);
    shouldScrollEnd.current = false;
    try {
      await loadMessages(page + 1, true);
    } finally {
      setLoadingMore(false);
    }
  };

  const loadGroupInfo = useCallback(async () => {
    if (type !== 'group' || !groupId) return;
    try {
      const g = await api.getGroup(groupId);
      const count = g.members?.filter((m) => m.status === 'active').length || 0;
      setMemberCount(count);
      setAnnouncement(g.announcement || '');
      setChatTitle(g.name || title);
      const myMember = g.members?.find(
        (m) => sameUserId(m.user?._id || m.user, myId) && m.status === 'active'
      );
      const isManager = myMember && ['owner', 'admin'].includes(myMember.role);
      setCanSpeak(!g.muteAll || isManager);
    } catch {
      // 网络失败时保留本地状态
    }
  }, [type, groupId, myId, title]);

  useEffect(() => {
    loadMessages(1);
    joinRoom(convId);
    const unsubMsg = onReceiveMessage((msg) => {
      if (String(msg.convId) === String(convId)) {
        shouldScrollEnd.current = true;
        setMessages((prev) => appendMessage(prev, msg));
      }
    });
    return () => {
      leaveRoom(convId);
      unsubMsg?.();
    };
  }, [convId]);

  useEffect(() => {
    loadGroupInfo();
  }, [loadGroupInfo]);

  useEffect(() => {
    if (!groupId) return undefined;
    const unsub = onGroupUpdated(({ groupId: gid }) => {
      if (String(gid) === String(groupId)) loadGroupInfo();
    });
    return unsub;
  }, [groupId, loadGroupInfo]);

  const send = async () => {
    if (!text.trim()) return;
    const content = text.trim();
    setText('');
    try {
      const msg = await api.sendMessage({ convId, content, type: 'text' });
      shouldScrollEnd.current = true;
      setMessages((prev) => appendMessage(prev, msg));
    } catch (e) {
      Alert.alert('发送失败', e.message);
      setText(content);
    }
  };

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('提示', '需要相册权限才能发送图片');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled) {
      try {
        const url = await uploadImage(result.assets[0].uri);
        const msg = await api.sendMessage({ convId, content: url, type: 'image' });
        shouldScrollEnd.current = true;
        setMessages((prev) => appendMessage(prev, msg));
      } catch (e) {
        Alert.alert('发送失败', e.message);
      }
    }
  };

  const enrichMessage = (item) => {
    const isMe = sameUserId(item.from?._id || item.from?.id || item.from, myId);
    if (isMe && !item.from?.nickname) {
      return {
        ...item,
        from: { nickname: user.nickname, avatar: user.avatar, _id: myId },
      };
    }
    return item;
  };

  const handleScroll = (e) => {
    const offsetY = e.nativeEvent.contentOffset.y;
    if (offsetY <= 40) loadMoreHistory();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{chatTitle}</Text>
          {type === 'group' && (
            <Text style={styles.headerSub}>{memberCount > 0 ? `${memberCount} 人` : '群聊'}</Text>
          )}
        </View>
        {type === 'group' && groupId ? (
          <TouchableOpacity onPress={() => navigation.navigate('GroupManage', { groupId, title: chatTitle })}>
            <Ionicons name="settings-outline" size={24} color={Colors.primary} />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 28 }} />
        )}
      </View>

      {announcement ? (
        <TouchableOpacity
          style={styles.announceBar}
          onPress={() => groupId && navigation.navigate('GroupManage', { groupId, title: chatTitle })}
        >
          <Ionicons name="megaphone-outline" size={14} color={Colors.orange} />
          <Text style={styles.announceText} numberOfLines={1}>{announcement}</Text>
        </TouchableOpacity>
      ) : null}

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item, i) => String(item._id || item.id || i)}
        renderItem={({ item }) => (
          <ChatBubble
            message={enrichMessage(item)}
            isMe={sameUserId(item.from?._id || item.from?.id || item.from, myId)}
            isGroup={type === 'group'}
          />
        )}
        contentContainerStyle={styles.list}
        onScroll={handleScroll}
        scrollEventThrottle={200}
        ListHeaderComponent={
          loadingMore ? (
            <View style={styles.loadMore}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={styles.loadMoreText}>加载历史消息...</Text>
            </View>
          ) : hasMore && messages.length >= PAGE_SIZE ? (
            <TouchableOpacity style={styles.loadMore} onPress={loadMoreHistory}>
              <Text style={styles.loadMoreText}>↑ 查看更多历史消息</Text>
            </TouchableOpacity>
          ) : null
        }
        onContentSizeChange={() => {
          if (shouldScrollEnd.current) {
            flatListRef.current?.scrollToEnd({ animated: false });
          }
        }}
      />

      <ChatInput
        value={text}
        onChangeText={setText}
        onSend={send}
        onImagePick={pickImage}
        disabled={type === 'group' && !canSpeak}
        disabledHint="全员禁言中，仅管理员可发言"
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 52,
    paddingBottom: 12,
    paddingHorizontal: 8,
    backgroundColor: Colors.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  backBtn: { padding: 4 },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '600', color: Colors.text },
  headerSub: { fontSize: 12, color: Colors.textSecondary },
  announceBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E7',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  announceText: { flex: 1, fontSize: 13, color: Colors.textSecondary },
  list: { paddingVertical: 12 },
  loadMore: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, gap: 8 },
  loadMoreText: { fontSize: 13, color: Colors.textSecondary },
});
