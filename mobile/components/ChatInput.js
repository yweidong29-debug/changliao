import React, { useState } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import EmojiPanel from './EmojiPanel';
import { Colors } from '../constants/theme';

export default function ChatInput({
  value,
  onChangeText,
  onSend,
  onImagePick,
  disabled = false,
  disabledHint = '全员禁言中',
}) {
  const [showEmoji, setShowEmoji] = useState(false);

  const handleEmoji = (emoji) => {
    onChangeText((value || '') + emoji);
  };

  if (disabled) {
    return (
      <View style={styles.mutedBar}>
        <Ionicons name="volume-mute" size={18} color={Colors.textSecondary} />
        <Text style={styles.mutedText}>{disabledHint}</Text>
      </View>
    );
  }

  return (
    <View>
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => setShowEmoji((v) => !v)}
        >
          <Ionicons
            name={showEmoji ? 'happy' : 'happy-outline'}
            size={24}
            color={Colors.primary}
          />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder="输入消息..."
          placeholderTextColor={Colors.textLight}
          multiline
        />
        <TouchableOpacity style={styles.iconBtn} onPress={onImagePick}>
          <Ionicons name="image-outline" size={24} color={Colors.primary} />
        </TouchableOpacity>
        {value.trim() ? (
          <TouchableOpacity style={styles.sendBtn} onPress={onSend}>
            <Ionicons name="send" size={20} color="#fff" />
          </TouchableOpacity>
        ) : null}
      </View>
      <EmojiPanel visible={showEmoji} onSelect={handleEmoji} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 15,
    maxHeight: 100,
    color: Colors.text,
  },
  iconBtn: { padding: 8 },
  sendBtn: {
    backgroundColor: Colors.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  mutedBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  mutedText: { fontSize: 14, color: Colors.textSecondary },
});
