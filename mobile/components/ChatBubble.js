import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Avatar from './Avatar';
import { resolveImageUrl } from '../utils/helpers';
import { isEmojiOnly } from '../constants/emojis';
import { Colors } from '../constants/theme';

export default function ChatBubble({ message, isMe, isGroup = false }) {
  const { content, type, from, time } = message;
  const timeStr = time
    ? new Date(time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    : '';
  const showName = isGroup && from?.nickname;
  const emojiOnly = type === 'text' && isEmojiOnly(content);

  return (
    <View style={[styles.row, isMe && styles.rowMe]}>
      <Avatar name={from?.nickname} uri={from?.avatar} size={36} />
      <View style={[styles.bubbleWrap, isMe && styles.bubbleWrapMe]}>
        {showName && (
          <Text style={[styles.senderName, isMe && styles.senderNameMe]}>
            {from.nickname}
          </Text>
        )}
        {isMe ? (
          <LinearGradient
            colors={[Colors.primary, Colors.primaryLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.bubbleMe, emojiOnly && styles.bubbleEmoji]}
          >
            {type === 'image' ? (
              <Image source={{ uri: resolveImageUrl(content) }} style={styles.image} />
            ) : (
              <Text style={[styles.textMe, emojiOnly && styles.emojiText]}>{content}</Text>
            )}
          </LinearGradient>
        ) : (
          <View style={[styles.bubbleOther, emojiOnly && styles.bubbleEmoji]}>
            {type === 'image' ? (
              <Image source={{ uri: resolveImageUrl(content) }} style={styles.image} />
            ) : (
              <Text style={[styles.textOther, emojiOnly && styles.emojiText]}>{content}</Text>
            )}
          </View>
        )}
        <Text style={[styles.time, isMe && styles.timeMe]}>{timeStr}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 16, paddingHorizontal: 12, alignItems: 'flex-end' },
  rowMe: { flexDirection: 'row-reverse' },
  bubbleWrap: { maxWidth: '70%', marginHorizontal: 8 },
  bubbleWrapMe: { alignItems: 'flex-end' },
  senderName: { fontSize: 12, color: Colors.textSecondary, marginBottom: 4, marginLeft: 4 },
  senderNameMe: { marginLeft: 0, marginRight: 4, textAlign: 'right' },
  bubbleMe: { borderRadius: 18, borderBottomRightRadius: 4, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleOther: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  bubbleEmoji: { backgroundColor: 'transparent', shadowOpacity: 0, elevation: 0, paddingHorizontal: 4 },
  textMe: { color: '#fff', fontSize: 15, lineHeight: 22 },
  textOther: { color: Colors.text, fontSize: 15, lineHeight: 22 },
  emojiText: { fontSize: 36, lineHeight: 42 },
  image: { width: 180, height: 120, borderRadius: 12 },
  time: { fontSize: 11, color: Colors.textLight, marginTop: 4, marginLeft: 4 },
  timeMe: { marginLeft: 0, marginRight: 4, textAlign: 'right' },
});
