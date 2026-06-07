import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { formatDate, getInitials } from '../utils/formatters';

export default function PostCard({ post, answerCount = 0, onPress }) {
  const catColors = COLORS.categories[post.category] ?? COLORS.categories.Pergunta;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.header}>
        <View style={[styles.tag, { backgroundColor: catColors.bg }]}>
          <Text style={[styles.tagText, { color: catColors.text }]}>{post.category}</Text>
        </View>
        <Text style={styles.date}>{formatDate(post.created_at)}</Text>
      </View>

      <Text style={styles.title} numberOfLines={2}>{post.title}</Text>
      <Text style={styles.content} numberOfLines={3}>{post.content}</Text>

      <View style={styles.footer}>
        <View style={styles.authorRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(post.author_name)}</Text>
          </View>
          <Text style={styles.authorName}>{post.author_name}</Text>
        </View>
        <View style={styles.answersRow}>
          <Ionicons name="chatbubble-outline" size={13} color={COLORS.textMuted} />
          <Text style={styles.answersText}>{answerCount}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  tag: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  tagText: { fontSize: 11, fontWeight: '700' },
  date: { fontSize: 11, color: COLORS.textMuted },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.xs,
    lineHeight: 20,
  },
  content: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginBottom: SPACING.md,
  },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 10, fontWeight: '700', color: COLORS.primary },
  authorName: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },
  answersRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  answersText: { fontSize: 12, color: COLORS.textMuted },
});
