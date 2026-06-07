import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function OnboardingScreen({ onComplete }) {
  const db = useSQLiteContext();
  const [name, setName] = useState('');
  const [course, setCourse] = useState('');
  const [period, setPeriod] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert('Atenção', 'Por favor, informe seu nome.');
      return;
    }
    setLoading(true);
    await db.runAsync(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?), (?, ?), (?, ?)',
      ['user_name', name.trim(), 'user_course', course.trim(), 'user_period', period.trim()]
    );
    setLoading(false);
    onComplete({ name: name.trim(), course: course.trim(), period: period.trim() });
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.heroSection}>
          <View style={styles.logoCircle}>
            <Ionicons name="school" size={48} color="#fff" />
          </View>
          <Text style={styles.appName}>MonitorIA</Text>
          <Text style={styles.tagline}>Conectando alunos que aprendem{'\n'}e alunos que ensinam</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.formTitle}>Vamos começar!</Text>
          <Text style={styles.formSubtitle}>Crie seu perfil para continuar</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Nome completo *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Ex: João Silva"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Curso</Text>
            <TextInput
              style={styles.input}
              value={course}
              onChangeText={setCourse}
              placeholder="Ex: Ciência da Computação"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Período</Text>
            <TextInput
              style={styles.input}
              value={period}
              onChangeText={setPeriod}
              placeholder="Ex: 3º período"
              placeholderTextColor={COLORS.textMuted}
            />
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.buttonText}>{loading ? 'Salvando...' : 'Começar'}</Text>
            {!loading && <Ionicons name="arrow-forward" size={20} color="#fff" />}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.primary },
  container: { flexGrow: 1 },
  heroSection: {
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    paddingTop: 72,
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.xl,
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  appName: { fontSize: 32, fontWeight: '800', color: '#fff', marginBottom: SPACING.xs },
  tagline: { fontSize: 15, color: 'rgba(255,255,255,0.8)', textAlign: 'center', lineHeight: 22 },
  form: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: SPACING.xl,
    paddingTop: SPACING.lg,
  },
  formTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.xs },
  formSubtitle: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.lg },
  field: { marginBottom: SPACING.md },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: SPACING.xs },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
