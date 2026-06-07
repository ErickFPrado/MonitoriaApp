import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { useUser } from '../contexts/UserContext';
import { getInitials } from '../utils/formatters';

export default function ProfileScreen() {
  const db = useSQLiteContext();
  const { user, setUser } = useUser();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? '');
  const [course, setCourse] = useState(user?.course ?? '');
  const [period, setPeriod] = useState(user?.period ?? '');
  const [stats, setStats] = useState({ posts: 0, answers: 0, monitorias: 0 });
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { loadStats(); }, []));

  async function loadStats() {
    const postsCount = await db.getFirstAsync(
      'SELECT COUNT(*) as count FROM posts WHERE author_name = ?', [user?.name]
    );
    const answersCount = await db.getFirstAsync(
      'SELECT COUNT(*) as count FROM answers WHERE author_name = ?', [user?.name]
    );
    const monitoriasCount = await db.getFirstAsync(
      'SELECT COUNT(*) as count FROM monitorias WHERE author_name = ?', [user?.name]
    );
    setStats({
      posts: postsCount?.count ?? 0,
      answers: answersCount?.count ?? 0,
      monitorias: monitoriasCount?.count ?? 0,
    });
  }

  async function onRefresh() {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  }

  async function handleSave() {
    if (!name.trim()) { Alert.alert('Atenção', 'O nome não pode ficar vazio.'); return; }
    await db.runAsync(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?), (?, ?), (?, ?)',
      ['user_name', name.trim(), 'user_course', course.trim(), 'user_period', period.trim()]
    );
    setUser({ name: name.trim(), course: course.trim(), period: period.trim() });
    setEditing(false);
  }

  function handleCancelEdit() {
    setName(user?.name ?? '');
    setCourse(user?.course ?? '');
    setPeriod(user?.period ?? '');
    setEditing(false);
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
    >
      <View style={styles.header}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarLargeText}>{getInitials(user?.name ?? '?')}</Text>
        </View>
        {!editing ? (
          <>
            <Text style={styles.userName}>{user?.name}</Text>
            {user?.course ? <Text style={styles.userCourse}>{user.course}</Text> : null}
            {user?.period ? (
              <View style={styles.periodBadge}>
                <Text style={styles.periodText}>{user.period}</Text>
              </View>
            ) : null}
            <TouchableOpacity style={styles.editBtn} onPress={() => setEditing(true)}>
              <Ionicons name="pencil-outline" size={16} color={COLORS.primary} />
              <Text style={styles.editBtnText}>Editar perfil</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.editForm}>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Nome"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="words"
            />
            <TextInput
              style={styles.input}
              value={course}
              onChangeText={setCourse}
              placeholder="Curso"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="words"
            />
            <TextInput
              style={styles.input}
              value={period}
              onChangeText={setPeriod}
              placeholder="Período"
              placeholderTextColor={COLORS.textMuted}
            />
            <View style={styles.editActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={handleCancelEdit}>
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      <View style={styles.statsRow}>
        <StatCard icon="newspaper-outline" value={stats.posts} label="Publicações" />
        <StatCard icon="chatbubble-outline" value={stats.answers} label="Respostas" />
        <StatCard icon="school-outline" value={stats.monitorias} label="Monitorias" />
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.sectionTitle}>Sobre o app</Text>
        <InfoRow icon="information-circle-outline" text="MonitorIA — Conectando alunos" />
        <InfoRow icon="shield-checkmark-outline" text="Dados armazenados localmente no dispositivo" />
        <InfoRow icon="code-slash-outline" text="Desenvolvido com React Native + Expo" />
      </View>
    </ScrollView>
  );
}

function StatCard({ icon, value, label }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={22} color={COLORS.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function InfoRow({ icon, text }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={18} color={COLORS.textSecondary} />
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { backgroundColor: COLORS.background },
  container: { paddingBottom: SPACING.xl },
  header: {
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.md,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  avatarLargeText: { fontSize: 28, fontWeight: '800', color: '#fff' },
  userName: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 4 },
  userCourse: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginBottom: SPACING.xs },
  periodBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.md,
  },
  periodText: { fontSize: 13, color: '#fff', fontWeight: '600' },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  editBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  editForm: { width: '100%', gap: SPACING.sm },
  input: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    fontSize: 14,
    color: '#fff',
    backgroundColor: 'rgba(255,255,255,0.15)',
    placeholderTextColor: 'rgba(255,255,255,0.5)',
  },
  editActions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.xs },
  cancelBtn: {
    flex: 1,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  saveBtn: {
    flex: 1,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  saveBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  statsRow: {
    flexDirection: 'row',
    margin: SPACING.md,
    gap: SPACING.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600' },
  infoSection: {
    marginHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 4 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  infoText: { fontSize: 13, color: COLORS.textSecondary, flex: 1 },
});
