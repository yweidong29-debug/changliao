import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../components/Avatar';
import { ListItem } from '../components/ListItems';
import { useAuth } from '../store/AuthContext';
import { Colors } from '../constants/theme';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();

  const menuItems = [
    { icon: 'person-outline', color: Colors.primary, title: '编辑资料', screen: 'EditProfile' },
    { icon: 'notifications-outline', color: '#E74C3C', title: '消息通知', screen: 'Notifications' },
    { icon: 'settings-outline', color: Colors.textSecondary, title: '设置', screen: 'Settings' },
    { icon: 'information-circle-outline', color: Colors.primaryLight, title: '关于畅聊', screen: 'About' },
  ];

  return (
    <ScrollView style={styles.container}>
      <LinearGradient colors={[Colors.primary, Colors.primaryLight]} style={styles.header}>
        <Avatar name={user?.nickname} uri={user?.avatar} size={72} />
        <Text style={styles.name}>{user?.nickname}</Text>
        <Text style={styles.id}>ID: {user?.phone}</Text>
        {user?.role === 'admin' && (
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>管理员</Text>
          </View>
        )}
      </LinearGradient>

      <View style={styles.menuCard}>
        {menuItems.map((item, i) => (
          <ListItem
            key={i}
            icon={item.icon}
            iconColor={item.color}
            title={item.title}
            onPress={() => navigation.navigate(item.screen)}
          />
        ))}
      </View>

      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={() =>
          Alert.alert('退出登录', '确定要退出吗？', [
            { text: '取消' },
            { text: '确定', onPress: logout, style: 'destructive' },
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
  header: { alignItems: 'center', paddingTop: 70, paddingBottom: 32, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  name: { fontSize: 22, fontWeight: '700', color: '#fff', marginTop: 12 },
  id: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  roleBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginTop: 8 },
  roleText: { color: '#fff', fontSize: 12 },
  menuCard: { backgroundColor: Colors.white, marginHorizontal: 16, marginTop: -16, borderRadius: 16, overflow: 'hidden', elevation: 3 },
  logoutBtn: { margin: 24, backgroundColor: Colors.white, borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  logoutText: { color: Colors.danger, fontSize: 16, fontWeight: '600' },
});
