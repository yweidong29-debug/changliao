import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Modal,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import Avatar from '../components/Avatar';
import { api } from '../services/api';
import { useAuth } from '../store/AuthContext';
import { sameUserId } from '../utils/helpers';
import { onGroupUpdated } from '../services/socket';
import { Colors } from '../constants/theme';

const ROLE_LABEL = { owner: '群主', admin: '管理员', member: '成员' };

export default function GroupManageScreen({ route, navigation }) {
  const { groupId, title } = route.params;
  const { user } = useAuth();
  const [group, setGroup] = useState(null);
  const [pending, setPending] = useState([]);
  const [announcement, setAnnouncement] = useState('');
  const [groupName, setGroupName] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [friends, setFriends] = useState([]);
  const [selectedInvite, setSelectedInvite] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const myId = user?.id || user?._id;

  const load = async () => {
    try {
      const [g, p] = await Promise.all([
        api.getGroup(groupId),
        api.getPendingMembers(groupId).catch(() => []),
      ]);
      setGroup(g);
      setPending(p);
      setAnnouncement(g.announcement || '');
      setGroupName(g.name || title);
    } catch (e) {
      Alert.alert('加载失败', e.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, [groupId]));

  useEffect(() => {
    const unsub = onGroupUpdated(({ groupId: gid }) => {
      if (String(gid) === String(groupId)) load();
    });
    return unsub;
  }, [groupId]);

  const myMember = group?.members?.find(
    (m) => sameUserId(m.user?._id || m.user, myId) && m.status === 'active'
  );
  const isManager = myMember && ['owner', 'admin'].includes(myMember.role);
  const isOwner = myMember?.role === 'owner';
  const activeMembers = group?.members?.filter((m) => m.status === 'active') || [];

  const openInvite = async () => {
    try {
      const list = await api.getFriends();
      const memberIds = activeMembers.map((m) => String(m.user?._id || m.user));
      setFriends(list.filter((f) => !memberIds.includes(String(f._id || f.id))));
      setSelectedInvite([]);
      setShowInvite(true);
    } catch (e) {
      Alert.alert('失败', e.message);
    }
  };

  const toggleInvite = (id) => {
    setSelectedInvite((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const submitInvite = async () => {
    if (!selectedInvite.length) {
      Alert.alert('提示', '请选择要邀请的好友');
      return;
    }
    try {
      await api.inviteToGroup(groupId, selectedInvite);
      setShowInvite(false);
      Alert.alert('成功', '邀请已发送，等待对方确认');
      load();
    } catch (e) {
      Alert.alert('失败', e.message);
    }
  };

  const saveName = async () => {
    if (!groupName.trim()) {
      Alert.alert('提示', '群名称不能为空');
      return;
    }
    try {
      await api.updateGroupName(groupId, groupName.trim());
      setEditingName(false);
      Alert.alert('成功', '群名称已更新');
      load();
    } catch (e) {
      Alert.alert('失败', e.message);
    }
  };

  const handleJoin = async (applicantId, action) => {
    try {
      await api.handleJoin(groupId, applicantId, action);
      Alert.alert('成功', action === 'approve' ? '已同意入群' : '已拒绝');
      load();
    } catch (e) {
      Alert.alert('失败', e.message);
    }
  };

  const kick = (targetId, name) => {
    Alert.alert('踢出成员', `确定将「${name}」移出群聊？`, [
      { text: '取消' },
      {
        text: '确定',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.kickMember(groupId, targetId);
            Alert.alert('成功', '已踢出该成员');
            load();
          } catch (e) {
            Alert.alert('失败', e.message);
          }
        },
      },
    ]);
  };

  const toggleMuteAll = async (value) => {
    try {
      await api.toggleMuteAll(groupId, value);
      Alert.alert('成功', value ? '已开启全员禁言' : '已关闭全员禁言');
      load();
    } catch (e) {
      Alert.alert('失败', e.message);
    }
  };

  const toggleMute = async (targetId, isMuted, name) => {
    try {
      await api.muteMember(groupId, targetId, !isMuted);
      Alert.alert('成功', isMuted ? `已解除「${name}」禁言` : `已禁言「${name}」`);
      load();
    } catch (e) {
      Alert.alert('失败', e.message);
    }
  };

  const setRole = (targetId, name, currentRole) => {
    const newRole = currentRole === 'admin' ? 'member' : 'admin';
    const label = newRole === 'admin' ? '设为管理员' : '取消管理员';
    Alert.alert(label, `确定将「${name}」${label}？`, [
      { text: '取消' },
      {
        text: '确定',
        onPress: async () => {
          try {
            await api.setMemberRole(groupId, targetId, newRole);
            load();
          } catch (e) {
            Alert.alert('失败', e.message);
          }
        },
      },
    ]);
  };

  const saveAnnouncement = async () => {
    try {
      await api.updateAnnouncement(groupId, announcement);
      Alert.alert('成功', '群公告已更新');
      load();
    } catch (e) {
      Alert.alert('失败', e.message);
    }
  };

  const enterChat = async () => {
    try {
      const conv = await api.getGroupConversation(groupId);
      navigation.navigate('Chat', {
        convId: conv._id || conv.id,
        title: group?.name || title,
        type: 'group',
        groupId,
      });
    } catch (e) {
      Alert.alert('失败', e.message);
    }
  };

  const leaveGroup = () => {
    Alert.alert('退出群聊', '确定退出该群？', [
      { text: '取消' },
      {
        text: '退出',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.leaveGroup(groupId);
            navigation.popToTop();
          } catch (e) {
            Alert.alert('失败', e.message);
          }
        },
      },
    ]);
  };

  const dissolveGroup = () => {
    Alert.alert('解散群聊', '解散后所有聊天记录将不可访问，确定解散？', [
      { text: '取消' },
      {
        text: '解散',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.dissolveGroup(groupId);
            navigation.popToTop();
          } catch (e) {
            Alert.alert('失败', e.message);
          }
        },
      },
    ]);
  };

  const showMemberActions = (m) => {
    const uid = m.user?._id || m.user;
    if (sameUserId(uid, myId)) return;

    const options = [];
    const cancel = { text: '取消', style: 'cancel' };

    if (isManager && m.role !== 'owner') {
      const isMuted = group?.mutedUsers?.some((u) => u.toString() === uid?.toString());
      options.push({
        text: isMuted ? '解除禁言' : '禁言',
        onPress: () => toggleMute(uid, isMuted, m.user?.nickname),
      });
      if (isOwner && m.role !== 'owner') {
        options.push({
          text: m.role === 'admin' ? '取消管理员' : '设为管理员',
          onPress: () => setRole(uid, m.user?.nickname, m.role),
        });
      }
      if (!(m.role === 'admin' && !isOwner)) {
        options.push({
          text: '踢出群聊',
          style: 'destructive',
          onPress: () => kick(uid, m.user?.nickname),
        });
      }
    }

    if (options.length === 0) return;
    Alert.alert(m.user?.nickname, '选择操作', [...options, cancel]);
  };

  if (loading) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>群管理</Text>
        <TouchableOpacity onPress={enterChat}>
          <Ionicons name="chatbubble-ellipses" size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={async () => {
            setRefreshing(true);
            await load();
            setRefreshing(false);
          }} />
        }
      >
        <View style={styles.groupCard}>
          <Avatar name={groupName} uri={group?.avatar} size={56} />
          <View style={styles.groupInfo}>
            {editingName && isManager ? (
              <View style={styles.nameEditRow}>
                <TextInput style={styles.nameInput} value={groupName} onChangeText={setGroupName} />
                <TouchableOpacity onPress={saveName}><Ionicons name="checkmark-circle" size={28} color={Colors.secondary} /></TouchableOpacity>
              </View>
            ) : (
              <View style={styles.nameRow}>
                <Text style={styles.groupName}>{groupName}</Text>
                {isManager && (
                  <TouchableOpacity onPress={() => setEditingName(true)}>
                    <Ionicons name="create-outline" size={20} color={Colors.primary} />
                  </TouchableOpacity>
                )}
              </View>
            )}
            <Text style={styles.groupMeta}>{activeMembers.length} 人 · 我的角色：{ROLE_LABEL[myMember?.role] || '成员'}</Text>
          </View>
        </View>

        {isManager && (
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={openInvite}>
              <Ionicons name="person-add" size={22} color={Colors.primary} />
              <Text style={styles.actionText}>邀请成员</Text>
            </TouchableOpacity>
            {pending.length > 0 && (
              <View style={styles.pendingBadge}>
                <Text style={styles.pendingBadgeText}>{pending.length} 待审核</Text>
              </View>
            )}
          </View>
        )}

        {group?.announcement && !isManager && (
          <View style={styles.announceBanner}>
            <Ionicons name="megaphone" size={16} color={Colors.orange} />
            <Text style={styles.announceBannerText}>{group.announcement}</Text>
          </View>
        )}

        {isManager && (
          <View style={styles.section}>
            <View style={styles.muteAllRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.muteAllTitle}>全员禁言</Text>
                <Text style={styles.muteAllDesc}>开启后仅群主和管理员可发言</Text>
              </View>
              <Switch
                value={!!group?.muteAll}
                onValueChange={toggleMuteAll}
                trackColor={{ false: Colors.border, true: Colors.primary }}
              />
            </View>
          </View>
        )}

        {group?.muteAll && !isManager && (
          <View style={styles.mutedBanner}>
            <Ionicons name="volume-mute" size={16} color={Colors.orange} />
            <Text style={styles.mutedBannerText}>全员禁言中，仅群主和管理员可发言</Text>
          </View>
        )}

        {isManager && pending.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>待审核成员 ({pending.length})</Text>
            {pending.map((m) => (
              <View style={styles.memberRow} key={String(m.user?._id || m.user)}>
                <Avatar name={m.user?.nickname} uri={m.user?.avatar} size={40} />
                <Text style={styles.memberNameFlex}>{m.user?.nickname}</Text>
                <TouchableOpacity style={styles.approveBtn} onPress={() => handleJoin(m.user._id, 'approve')}>
                  <Text style={styles.approveText}>同意</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.rejectBtn} onPress={() => handleJoin(m.user._id, 'reject')}>
                  <Text style={styles.rejectText}>拒绝</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>群公告</Text>
          {isManager ? (
            <>
              <TextInput
                style={styles.announceInput}
                value={announcement}
                onChangeText={setAnnouncement}
                placeholder="输入群公告，所有成员可见"
                multiline
              />
              <TouchableOpacity style={styles.saveBtn} onPress={saveAnnouncement}>
                <Text style={styles.saveBtnText}>保存公告</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles.announceReadonly}>{group?.announcement || '暂无公告'}</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>群成员 ({activeMembers.length})</Text>
          {activeMembers.map((m) => {
            const uid = m.user?._id || m.user;
            const isMuted = group?.mutedUsers?.some((u) => u.toString() === uid?.toString());
            const canManage = isManager && !sameUserId(uid, myId) && m.role !== 'owner';
            return (
              <TouchableOpacity
                key={String(uid)}
                style={styles.memberRow}
                onPress={() => canManage && showMemberActions(m)}
                activeOpacity={canManage ? 0.7 : 1}
                disabled={!canManage}
              >
                <Avatar name={m.user?.nickname} uri={m.user?.avatar} size={40} />
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>{m.user?.nickname}</Text>
                  <Text style={styles.memberRole}>{ROLE_LABEL[m.role]}</Text>
                </View>
                {isMuted && <Text style={styles.mutedTag}>禁言</Text>}
                {canManage && (
                  <Ionicons name="ellipsis-horizontal" size={20} color={Colors.textLight} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.bottomActions}>
          {!isOwner && myMember && (
            <TouchableOpacity style={styles.leaveBtn} onPress={leaveGroup}>
              <Text style={styles.leaveText}>退出群聊</Text>
            </TouchableOpacity>
          )}
          {isOwner && (
            <TouchableOpacity style={styles.dissolveBtn} onPress={dissolveGroup}>
              <Text style={styles.dissolveText}>解散群聊</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      <Modal visible={showInvite} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>邀请好友入群</Text>
            <FlatList
              data={friends}
              keyExtractor={(f) => String(f._id || f.id)}
              style={{ maxHeight: 320 }}
              renderItem={({ item }) => {
                const id = item._id || item.id;
                const checked = selectedInvite.includes(id);
                return (
                  <TouchableOpacity style={styles.inviteItem} onPress={() => toggleInvite(id)}>
                    <Avatar name={item.nickname} uri={item.avatar} size={36} />
                    <Text style={styles.inviteName}>{item.nickname}</Text>
                    <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={24} color={checked ? Colors.primary : Colors.textLight} />
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={<Text style={styles.empty}>暂无可邀请的好友</Text>}
            />
            <TouchableOpacity onPress={submitInvite}>
              <LinearGradient colors={[Colors.primary, Colors.primaryLight]} style={styles.modalBtn}>
                <Text style={styles.modalBtnText}>发送邀请 ({selectedInvite.length})</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowInvite(false)}>
              <Text style={styles.modalCloseText}>取消</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 52, paddingHorizontal: 12, paddingBottom: 12, backgroundColor: Colors.white },
  headerTitle: { fontSize: 17, fontWeight: '600' },
  groupCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: 16, marginBottom: 8 },
  groupInfo: { flex: 1, marginLeft: 12 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nameEditRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nameInput: { flex: 1, fontSize: 18, fontWeight: '600', color: Colors.text, borderBottomWidth: 1, borderBottomColor: Colors.primary, paddingVertical: 4 },
  groupName: { fontSize: 18, fontWeight: '600', color: Colors.text },
  groupMeta: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
  actionRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: 16, marginBottom: 8, gap: 12 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(108,92,231,0.1)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  actionText: { color: Colors.primary, fontWeight: '600' },
  pendingBadge: { backgroundColor: Colors.orange, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  pendingBadgeText: { color: '#fff', fontSize: 12 },
  announceBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF8E7', marginHorizontal: 16, marginBottom: 8, padding: 12, borderRadius: 12, gap: 8 },
  announceBannerText: { flex: 1, fontSize: 13, color: Colors.textSecondary },
  section: { backgroundColor: Colors.white, marginBottom: 8, padding: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: Colors.text, marginBottom: 12 },
  memberRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border },
  memberInfo: { flex: 1, marginLeft: 12 },
  memberName: { fontSize: 15, color: Colors.text },
  memberNameFlex: { flex: 1, marginLeft: 12, fontSize: 15, color: Colors.text },
  memberRole: { fontSize: 12, color: Colors.textSecondary },
  muteAllRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  muteAllTitle: { fontSize: 15, fontWeight: '600', color: Colors.text },
  muteAllDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
  mutedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  mutedBannerText: { flex: 1, fontSize: 13, color: Colors.orange },
  mutedTag: { fontSize: 11, color: Colors.orange, marginRight: 8, backgroundColor: '#FFF3E0', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  approveBtn: { backgroundColor: Colors.secondary, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8, marginRight: 6 },
  approveText: { color: '#fff', fontSize: 13 },
  rejectBtn: { backgroundColor: Colors.background, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  rejectText: { color: Colors.textSecondary, fontSize: 13 },
  announceInput: { backgroundColor: Colors.background, borderRadius: 12, padding: 12, minHeight: 80, fontSize: 15, color: Colors.text },
  announceReadonly: { fontSize: 15, color: Colors.textSecondary, lineHeight: 22 },
  saveBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 10, alignItems: 'center', marginTop: 12 },
  saveBtnText: { color: '#fff', fontWeight: '600' },
  bottomActions: { padding: 16, gap: 12, marginBottom: 32 },
  leaveBtn: { backgroundColor: Colors.white, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  leaveText: { color: Colors.orange, fontSize: 16, fontWeight: '600' },
  dissolveBtn: { backgroundColor: Colors.white, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  dissolveText: { color: Colors.danger, fontSize: 16, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16, maxHeight: '70%' },
  modalTitle: { fontSize: 17, fontWeight: '600', textAlign: 'center', marginBottom: 16 },
  inviteItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border },
  inviteName: { flex: 1, marginLeft: 12, fontSize: 15 },
  modalBtn: { height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  modalBtnText: { color: '#fff', fontWeight: '600' },
  modalClose: { paddingVertical: 14, alignItems: 'center' },
  modalCloseText: { color: Colors.textSecondary },
  empty: { textAlign: 'center', color: Colors.textLight, padding: 20 },
});
