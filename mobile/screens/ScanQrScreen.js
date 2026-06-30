import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../components/Avatar';
import { api } from '../services/api';
import { parseFriendQr } from '../utils/qr';
import { Colors } from '../constants/theme';

export default function ScanQrScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [result, setResult] = useState(null);
  const [sending, setSending] = useState(false);

  const handleScan = async ({ data }) => {
    if (scanned) return;
    const userId = parseFriendQr(data);
    if (!userId) return;

    setScanned(true);
    try {
      const info = await api.scanFriendQr(data);
      setResult(info);
    } catch (e) {
      Alert.alert('扫码失败', e.message);
      setScanned(false);
    }
  };

  const sendRequest = async () => {
    if (!result?.user) return;
    setSending(true);
    try {
      await api.sendFriendRequest(result.user._id || result.user.id, '通过扫码添加');
      Alert.alert('成功', '好友申请已发送', [{ text: '好的', onPress: () => navigation.goBack() }]);
    } catch (e) {
      Alert.alert('失败', e.message);
    } finally {
      setSending(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Ionicons name="camera-outline" size={64} color={Colors.textLight} />
        <Text style={styles.permText}>需要相机权限才能扫码加好友</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>授权相机</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>返回</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>扫一扫</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.cameraWrap}>
        <CameraView
          style={StyleSheet.absoluteFillObject}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={scanned ? undefined : handleScan}
        />
        <View style={styles.scanFrame} />
        <Text style={styles.scanHint}>将好友二维码放入框内</Text>
      </View>

      {result && (
        <View style={styles.resultCard}>
          <Avatar name={result.user.nickname} uri={result.user.avatar} size={48} />
          <View style={styles.resultInfo}>
            <Text style={styles.resultName}>{result.user.nickname}</Text>
            {result.user.role === 'admin' && (
              <Text style={styles.adminTag}>管理员</Text>
            )}
          </View>
          {result.relationStatus === 'accepted' ? (
            <Text style={styles.statusText}>已是好友</Text>
          ) : result.relationStatus === 'pending' ? (
            <Text style={styles.statusText}>已申请</Text>
          ) : (
            <TouchableOpacity style={styles.addBtn} onPress={sendRequest} disabled={sending}>
              {sending ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.addBtnText}>添加</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      )}

      {scanned && !result && (
        <TouchableOpacity style={styles.rescanBtn} onPress={() => setScanned(false)}>
          <Text style={styles.rescanText}>重新扫描</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: Colors.background },
  permText: { fontSize: 15, color: Colors.textSecondary, marginTop: 16, textAlign: 'center' },
  permBtn: { backgroundColor: Colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24, marginTop: 20 },
  permBtnText: { color: '#fff', fontWeight: '600' },
  backLink: { color: Colors.primary, marginTop: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 52,
    paddingHorizontal: 12,
    paddingBottom: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: '600', color: '#fff' },
  cameraWrap: { flex: 1, position: 'relative' },
  scanFrame: {
    position: 'absolute',
    top: '25%',
    left: '15%',
    width: '70%',
    aspectRatio: 1,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderRadius: 16,
    backgroundColor: 'transparent',
  },
  scanHint: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    color: '#fff',
    fontSize: 14,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  resultInfo: { flex: 1, marginLeft: 12 },
  resultName: { fontSize: 16, fontWeight: '600', color: Colors.text },
  adminTag: { fontSize: 12, color: Colors.primary, marginTop: 2 },
  statusText: { fontSize: 14, color: Colors.textSecondary },
  addBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 16,
    minWidth: 64,
    alignItems: 'center',
  },
  addBtnText: { color: '#fff', fontWeight: '600' },
  rescanBtn: { padding: 16, alignItems: 'center', backgroundColor: Colors.white },
  rescanText: { color: Colors.primary, fontWeight: '600' },
});
