import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { formatDate, getInitials } from '../utils/formatters';

export default function MonitoriaCard({ monitoria, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.subjectRow}>
        <View style={styles.iconBg}>
          <Ionicons name="book-outline" size={18} color={COLORS.primary} />
        </View>
        <Text style={styles.subject} numberOfLines={1}>{monitoria.subject}</Text>
      </View>

      <Text style={styles.description} numberOfLines={2}>{monitoria.description}</Text>

      <View style={styles.infoRow}>
        <View style={styles.infoBadge}>
          <Ionicons name="time-outline" size={12} color={COLORS.primary} />
          <Text style={styles.infoText} numberOfLines={1}>{monitoria.schedule}</Text>
        </View>
        <View style={styles.infoBadge}>
          <Ionicons name="call-outline" size={12} color={COLORS.primary} />
          <Text style={styles.infoText} numberOfLines={1}>{monitoria.contact}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.authorRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(monitoria.author_name)}</Text>
          </View>
          <Text style={styles.authorName}>{monitoria.author_name}</Text>
        </View>
        <Text style={styles.date}>{formatDate(monitoria.created_at)}</Text>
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
  subjectRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  iconBg: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subject: { fontSize: 15, fontWeight: '700', color: COLORS.text, flex: 1 },
  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginBottom: SPACING.sm,
  },
  infoRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md, flexWrap: 'wrap' },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    maxWidth: '48%',
  },
  infoText: { fontSize: 11, color: COLORS.primary, fontWeight: '600', flexShrink: 1 },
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
  date: { fontSize: 11, color: COLORS.textMuted },
});
