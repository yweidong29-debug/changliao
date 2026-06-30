import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Avatar from '../components/Avatar';
import { useAuth } from '../store/AuthContext';
import { uploadImage } from '../services/api';
import { Colors } from '../constants/theme';

export default function EditProfileScreen({ navigation }) {
  const { user, updateUser } = useAuth();
  const [nickname, setNickname] = useState(user?.nickname || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNickname(user?.nickname || '');
    setAvatar(user?.avatar || '');
  }, [user]);

  const pickAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('提示', '需要相册权限');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled) {
      try {
        const url = await uploadImage(result.assets[0].uri);
        setAvatar(url);
      } catch (e) {
        Alert.alert('上传失败', e.message);
      }
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      await updateUser({ nickname, avatar });
      Alert.alert('成功', '资料已更新');
      navigation.goBack();
    } catch (e) {
      Alert.alert('失败', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>编辑资料</Text>
        <TouchableOpacity onPress={save} disabled={saving}>
          <Text style={styles.saveText}>{saving ? '...' : '保存'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.avatarSection}>
        <Avatar name={nickname} uri={avatar} size={80} />
        <TouchableOpacity style={styles.changeAvatar} onPress={pickAvatar}>
          <Text style={styles.changeAvatarText}>更换头像</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>昵称</Text>
        <TextInput style={styles.input} value={nickname} onChangeText={setNickname} placeholder="输入昵称" />
        <Text style={styles.label}>手机号</Text>
        <TextInput style={[styles.input, styles.disabled]} value={user?.phone} editable={false} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 52, paddingHorizontal: 12, paddingBottom: 12, backgroundColor: Colors.white },
  headerTitle: { fontSize: 17, fontWeight: '600' },
  saveText: { color: Colors.primary, fontSize: 16, fontWeight: '600' },
  avatarSection: { alignItems: 'center', paddingVertical: 32, backgroundColor: Colors.white, marginBottom: 12 },
  changeAvatar: { marginTop: 12 },
  changeAvatarText: { color: Colors.primary, fontSize: 14 },
  form: { backgroundColor: Colors.white, padding: 16 },
  label: { fontSize: 13, color: Colors.textSecondary, marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: Colors.background, borderRadius: 12, paddingHorizontal: 16, height: 48, fontSize: 16, color: Colors.text },
  disabled: { color: Colors.textLight },
});
