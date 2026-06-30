import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Avatar from '../components/Avatar';
import { api } from '../services/api';
import { Colors } from '../constants/theme';

export default function CreateGroupScreen({ navigation }) {
  const [name, setName] = useState('');
  const [friends, setFriends] = useState([]);
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    api.getFriends().then(setFriends).catch(() => {});
  }, []);

  const toggleMember = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const create = async () => {
    if (!name.trim()) {
      Alert.alert('提示', '请输入群名称');
      return;
    }
    try {
      const { group, conversation } = await api.createGroup({
        name: name.trim(),
        memberIds: selected,
      });
      navigation.replace('Chat', {
        convId: conversation._id || conversation.id,
        title: group.name,
        type: 'group',
        groupId: group._id || group.id,
      });
    } catch (e) {
      Alert.alert('创建失败', e.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>创建群聊</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>群名称</Text>
        <TextInput
          style={styles.input}
          placeholder="输入群名称"
          value={name}
          onChangeText={setName}
          placeholderTextColor={Colors.textLight}
        />

        <Text style={styles.label}>邀请成员（可选）</Text>
        <FlatList
          data={friends}
          keyExtractor={(f) => String(f._id || f.id)}
          style={styles.friendList}
          renderItem={({ item }) => {
            const id = item._id || item.id;
            const checked = selected.includes(id);
            return (
              <TouchableOpacity style={styles.friendItem} onPress={() => toggleMember(id)}>
                <Avatar name={item.nickname} uri={item.avatar} size={40} />
                <Text style={styles.friendName}>{item.nickname}</Text>
                <Ionicons
                  name={checked ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={checked ? Colors.primary : Colors.textLight}
                />
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={<Text style={styles.empty}>暂无好友可邀请</Text>}
        />

        <TouchableOpacity onPress={create}>
          <LinearGradient colors={[Colors.primary, Colors.primaryLight]} style={styles.btn}>
            <Text style={styles.btnText}>创建群聊</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 52, paddingHorizontal: 12, paddingBottom: 12, backgroundColor: Colors.white },
  headerTitle: { fontSize: 17, fontWeight: '600' },
  form: { padding: 16, flex: 1 },
  label: { fontSize: 14, color: Colors.textSecondary, marginBottom: 8, marginTop: 8 },
  input: { backgroundColor: Colors.white, borderRadius: 12, paddingHorizontal: 16, height: 48, fontSize: 16, marginBottom: 8, color: Colors.text },
  friendList: { maxHeight: 280, backgroundColor: Colors.white, borderRadius: 12, marginBottom: 16 },
  friendItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border },
  friendName: { flex: 1, marginLeft: 12, fontSize: 15 },
  empty: { textAlign: 'center', color: Colors.textLight, padding: 20 },
  btn: { height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
