import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import Avatar from '../components/Avatar';
import { api } from '../services/api';
import { useAuth } from '../store/AuthContext';
import { Colors } from '../constants/theme';

export default function AddFriendScreen({ navigation }) {
  const { user } = useAuth();
  const [keyword, setKeyword] = useState('');
  const [requestMsg, setRequestMsg] = useState('你好，我想加你为好友');
  const [results, setResults] = useState([]);
  const [pending, setPending] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [qrPayload, setQrPayload] = useState('');
  const isRegularUser = user?.role === 'user';

  useEffect(() => {
    loadPending();
    api.getMyQrCode().then((data) => setQrPayload(data.qrPayload)).catch(() => {});
  }, []);

  const loadPending = async () => {
    try {
      setPending(await api.getPendingFriends());
    } catch (e) {
      console.error(e);
    }
  };

  const search = async () => {
    if (!keyword.trim()) return;
    setSearching(true);
    try {
      setResults(await api.searchUsers(keyword));
    } catch (e) {
      Alert.alert('搜索失败', e.message);
    } finally {
      setSearching(false);
    }
  };

  const sendRequest = async (toId) => {
    try {
      await api.sendFriendRequest(toId, requestMsg);
      Alert.alert('成功', '好友申请已发送');
    } catch (e) {
      Alert.alert('失败', e.message);
    }
  };

  const handlePending = async (relationId, action) => {
    try {
      await api.handleFriendRequest(relationId, action);
      loadPending();
      const labels = { accept: '已同意', reject: '已拒绝', block: '已拉黑' };
      Alert.alert('成功', labels[action] || '操作成功');
    } catch (e) {
      Alert.alert('失败', e.message);
    }
  };

  const renderUser = (item) => (
    <View style={styles.userItem} key={item._id || item.id}>
      <Avatar name={item.nickname || item.from?.nickname} uri={item.avatar || item.from?.avatar} size={44} />
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.nickname || item.from?.nickname}</Text>
        {item.role === 'admin' && (
          <Text style={styles.adminTag}>管理员</Text>
        )}
      </View>
      <TouchableOpacity style={styles.addBtn} onPress={() => sendRequest(item._id || item.id)}>
        <Text style={styles.addBtnText}>添加</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>添加好友</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView>
        <View style={styles.qrRow}>
          <TouchableOpacity style={styles.qrBtn} onPress={() => setShowQr(true)}>
            <Ionicons name="qr-code" size={22} color={Colors.primary} />
            <Text style={styles.qrBtnText}>我的二维码</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.qrBtn} onPress={() => navigation.navigate('ScanQr')}>
            <Ionicons name="scan" size={22} color={Colors.secondary} />
            <Text style={styles.qrBtnText}>扫一扫</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder={isRegularUser ? '搜索管理员（手机号或昵称）' : '输入手机号或昵称'}
            value={keyword}
            onChangeText={setKeyword}
            placeholderTextColor={Colors.textLight}
          />
          <TouchableOpacity style={styles.searchBtn} onPress={search} disabled={searching}>
            <Text style={styles.searchBtnText}>{searching ? '...' : '搜索'}</Text>
          </TouchableOpacity>
        </View>

        {isRegularUser && (
          <Text style={styles.hint}>普通用户只能添加管理员为好友</Text>
        )}

        <View style={styles.msgRow}>
          <Text style={styles.msgLabel}>验证消息</Text>
          <TextInput
            style={styles.msgInput}
            value={requestMsg}
            onChangeText={setRequestMsg}
            placeholder="填写验证消息"
          />
        </View>

        {pending.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>好友申请 ({pending.length})</Text>
            {pending.map((p) => (
              <View style={styles.userItem} key={p._id}>
                <Avatar name={p.from?.nickname} uri={p.from?.avatar} size={44} />
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{p.from?.nickname}</Text>
                  <Text style={styles.userPhone}>{p.message || '请求添加好友'}</Text>
                </View>
                <TouchableOpacity style={styles.acceptBtn} onPress={() => handlePending(p._id, 'accept')}>
                  <Text style={styles.acceptText}>同意</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.rejectBtn} onPress={() => handlePending(p._id, 'reject')}>
                  <Text style={styles.rejectText}>拒绝</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.blockBtn} onPress={() => handlePending(p._id, 'block')}>
                  <Ionicons name="ban" size={18} color={Colors.danger} />
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}

        {results.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>搜索结果</Text>
            {results.map((r) => renderUser(r))}
          </>
        )}
      </ScrollView>

      <Modal visible={showQr} animationType="fade" transparent>
        <View style={styles.qrModalOverlay}>
          <View style={styles.qrModalContent}>
            <Text style={styles.qrModalTitle}>我的二维码</Text>
            <Avatar name={user?.nickname} uri={user?.avatar} size={56} />
            <Text style={styles.qrModalName}>{user?.nickname}</Text>
            {qrPayload ? (
              <View style={styles.qrBox}>
                <QRCode value={qrPayload} size={200} color={Colors.text} backgroundColor="#fff" />
              </View>
            ) : null}
            <Text style={styles.qrHint}>扫一扫上面的二维码，加我为好友</Text>
            <TouchableOpacity style={styles.qrCloseBtn} onPress={() => setShowQr(false)}>
              <Text style={styles.qrCloseText}>关闭</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 52, paddingHorizontal: 12, paddingBottom: 12, backgroundColor: Colors.white },
  headerTitle: { fontSize: 17, fontWeight: '600', color: Colors.text },
  qrRow: { flexDirection: 'row', paddingHorizontal: 16, paddingTop: 16, gap: 12 },
  qrBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingVertical: 14,
  },
  qrBtnText: { fontSize: 14, color: Colors.text, fontWeight: '500' },
  searchRow: { flexDirection: 'row', padding: 16, gap: 8 },
  searchInput: { flex: 1, backgroundColor: Colors.white, borderRadius: 12, paddingHorizontal: 16, height: 44, fontSize: 15, color: Colors.text },
  searchBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center' },
  searchBtnText: { color: '#fff', fontWeight: '600' },
  hint: { paddingHorizontal: 16, fontSize: 13, color: Colors.textSecondary, marginBottom: 8 },
  msgRow: { paddingHorizontal: 16, marginBottom: 8 },
  msgLabel: { fontSize: 13, color: Colors.textSecondary, marginBottom: 6 },
  msgInput: { backgroundColor: Colors.white, borderRadius: 12, paddingHorizontal: 16, height: 44, fontSize: 15 },
  sectionTitle: { paddingHorizontal: 16, paddingVertical: 8, fontSize: 13, color: Colors.textSecondary },
  userItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: Colors.white, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border },
  userInfo: { flex: 1, marginLeft: 12 },
  userName: { fontSize: 16, color: Colors.text, fontWeight: '500' },
  userPhone: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  adminTag: { fontSize: 12, color: Colors.primary, marginTop: 2 },
  addBtn: { backgroundColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 16 },
  addBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  acceptBtn: { backgroundColor: Colors.secondary, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, marginRight: 4 },
  acceptText: { color: '#fff', fontSize: 12 },
  rejectBtn: { backgroundColor: Colors.background, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, marginRight: 4 },
  rejectText: { color: Colors.textSecondary, fontSize: 12 },
  blockBtn: { padding: 6 },
  qrModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  qrModalContent: { backgroundColor: Colors.white, borderRadius: 20, padding: 24, alignItems: 'center', width: '85%' },
  qrModalTitle: { fontSize: 17, fontWeight: '600', marginBottom: 16 },
  qrModalName: { fontSize: 16, fontWeight: '500', marginTop: 8, marginBottom: 16 },
  qrBox: { padding: 16, backgroundColor: '#fff', borderRadius: 12 },
  qrHint: { fontSize: 13, color: Colors.textSecondary, marginTop: 16, textAlign: 'center' },
  qrCloseBtn: { marginTop: 20, paddingVertical: 10, paddingHorizontal: 32 },
  qrCloseText: { color: Colors.primary, fontSize: 16, fontWeight: '600' },
});
