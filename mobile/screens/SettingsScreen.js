import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ListItem } from '../components/ListItems';
import { useAuth } from '../store/AuthContext';
import { api } from '../services/api';
import { Colors } from '../constants/theme';

export default function SettingsScreen({ navigation }) {
  const { logout } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const clearCache = async () => {
    Alert.alert('清除缓存', '确定清除本地缓存？（不会退出登录）', [
      { text: '取消' },
      {
        text: '确定',
        onPress: async () => {
          const keys = await AsyncStorage.getAllKeys();
          const toRemove = keys.filter((k) => !k.startsWith('@changliao/'));
          if (toRemove.length) await AsyncStorage.multiRemove(toRemove);
          Alert.alert('完成', '缓存已清除');
        },
      },
    ]);
  };

  const changePassword = async () => {
    if (!oldPassword || !newPassword) {
      Alert.alert('提示', '请填写原密码和新密码');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('提示', '新密码至少6位');
      return;
    }
    try {
      await api.changePassword({ oldPassword, newPassword });
      Alert.alert('成功', '密码已修改');
      setShowPassword(false);
      setOldPassword('');
      setNewPassword('');
    } catch (e) {
      Alert.alert('失败', e.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>设置</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.card}>
        <ListItem
          icon="lock-closed-outline"
          iconColor={Colors.primary}
          title="修改密码"
          onPress={() => setShowPassword(!showPassword)}
        />
        {showPassword && (
          <View style={styles.passwordForm}>
            <TextInput
              style={styles.input}
              placeholder="原密码"
              secureTextEntry
              value={oldPassword}
              onChangeText={setOldPassword}
            />
            <TextInput
              style={styles.input}
              placeholder="新密码（至少6位）"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <TouchableOpacity style={styles.saveBtn} onPress={changePassword}>
              <Text style={styles.saveBtnText}>确认修改</Text>
            </TouchableOpacity>
          </View>
        )}
        <ListItem
          icon="notifications-outline"
          iconColor={Colors.orange}
          title="消息通知"
          onPress={() => navigation.navigate('Notifications')}
        />
        <ListItem
          icon="trash-outline"
          iconColor={Colors.textSecondary}
          title="清除缓存"
          onPress={clearCache}
        />
        <ListItem
          icon="information-circle-outline"
          iconColor={Colors.primaryLight}
          title="关于畅聊"
          onPress={() => navigation.navigate('About')}
        />
      </View>

      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={() =>
          Alert.alert('退出登录', '确定退出？', [
            { text: '取消' },
            { text: '退出', style: 'destructive', onPress: logout },
          ])
        }
      >
        <Text style={styles.logoutText}>退出登录</Text>
      </TouchableOpacity>
    </ScrollView>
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
  card: { backgroundColor: Colors.white, marginTop: 8 },
  passwordForm: { padding: 16, backgroundColor: Colors.background },
  input: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 44,
    marginBottom: 10,
    fontSize: 15,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: '600' },
  logoutBtn: {
    margin: 24,
    backgroundColor: Colors.white,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  logoutText: { color: Colors.danger, fontSize: 16, fontWeight: '600' },
});
