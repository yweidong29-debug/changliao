import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SvgXml } from 'react-native-svg';
import { useAuth } from '../store/AuthContext';
import { api } from '../services/api';
import { Colors } from '../constants/theme';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [captchaText, setCaptchaText] = useState('');
  const [captchaId, setCaptchaId] = useState('');
  const [captchaSvg, setCaptchaSvg] = useState('');
  const [loading, setLoading] = useState(false);

  const loadCaptcha = async () => {
    const data = await api.getCaptcha();
    setCaptchaId(data.id);
    setCaptchaSvg(data.svg);
  };

  useEffect(() => { loadCaptcha(); }, []);

  const handleRegister = async () => {
    if (!phone || !password || !nickname || !captchaText) {
      Alert.alert('提示', '请填写完整信息');
      return;
    }
    if (!/^1\d{10}$/.test(phone)) {
      Alert.alert('提示', '请输入正确的11位手机号');
      return;
    }
    if (password.length < 6) {
      Alert.alert('提示', '密码至少6位');
      return;
    }
    setLoading(true);
    try {
      await register(phone, password, nickname, captchaId, captchaText);
    } catch (e) {
      Alert.alert('注册失败', e.message);
      loadCaptcha();
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#EDE7FF', '#F5F6FA']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>创建账号</Text>
        <Text style={styles.subtitle}>加入我们的聊天社区</Text>

        {[
          { icon: 'call-outline', placeholder: '手机号', value: phone, set: setPhone, secure: false },
          { icon: 'person-outline', placeholder: '昵称', value: nickname, set: setNickname, secure: false },
          { icon: 'lock-closed-outline', placeholder: '密码', value: password, set: setPassword, secure: true },
        ].map((f, i) => (
          <View key={i} style={styles.inputWrap}>
            <Ionicons name={f.icon} size={20} color={Colors.textLight} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder={f.placeholder}
              placeholderTextColor={Colors.textLight}
              value={f.value}
              onChangeText={f.set}
              secureTextEntry={f.secure}
            />
          </View>
        ))}

        <View style={styles.captchaRow}>
          <View style={[styles.inputWrap, { flex: 1 }]}>
            <TextInput
              style={styles.input}
              placeholder="验证码"
              value={captchaText}
              onChangeText={setCaptchaText}
            />
          </View>
          <TouchableOpacity onPress={loadCaptcha} style={styles.captchaBox}>
            {captchaSvg ? <SvgXml xml={captchaSvg} width={100} height={40} /> : null}
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={handleRegister} disabled={loading}>
          <LinearGradient colors={[Colors.primary, Colors.primaryLight]} style={styles.btn}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>注 册</Text>}
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 24, paddingTop: 60 },
  back: { marginBottom: 20 },
  title: { fontSize: 28, fontWeight: '700', color: Colors.text },
  subtitle: { fontSize: 14, color: Colors.textSecondary, marginBottom: 32, marginTop: 8 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
    marginBottom: 12,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: Colors.text },
  captchaRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  captchaBox: { backgroundColor: Colors.white, borderRadius: 12, width: 110, height: 52, justifyContent: 'center', alignItems: 'center' },
  btn: { height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '600' },
});
