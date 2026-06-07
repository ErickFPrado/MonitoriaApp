import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { useUser } from '../contexts/UserContext';

export default function CreateMonitoriaScreen({ navigation }) {
  const db = useSQLiteContext();
  const { user } = useUser();
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [schedule, setSchedule] = useState('');
  const [contact, setContact] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!subject.trim()) { Alert.alert('Atenção', 'Informe a matéria.'); return; }
    if (!description.trim()) { Alert.alert('Atenção', 'Informe a descrição.'); return; }
    if (!schedule.trim()) { Alert.alert('Atenção', 'Informe o horário disponível.'); return; }
    if (!contact.trim()) { Alert.alert('Atenção', 'Informe um contato.'); return; }

    setSaving(true);
    await db.runAsync(
      'INSERT INTO monitorias (subject, description, schedule, contact, author_name, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [subject.trim(), description.trim(), schedule.trim(), contact.trim(), user.name, Date.now()]
    );
    setSaving(false);
    navigation.goBack();
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>Oferecer Monitoria</Text>
          <Text style={styles.bannerText}>
            Compartilhe seu conhecimento e ajude outros alunos a aprenderem melhor.
          </Text>
        </View>

        <Field label="Matéria / Disciplina *" required>
          <TextInput
            style={styles.input}
            value={subject}
            onChangeText={setSubject}
            placeholder="Ex: Cálculo II, POO, Circuitos Elétricos"
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="words"
          />
        </Field>

        <Field label="Descrição *">
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Descreva o que você pode ensinar, seu nível na matéria, metodologia..."
            placeholderTextColor={COLORS.textMuted}
            multiline
            textAlignVertical="top"
            maxLength={500}
          />
          <Text style={styles.charCount}>{description.length}/500</Text>
        </Field>

        <Field label="Horários disponíveis *">
          <TextInput
            style={styles.input}
            value={schedule}
            onChangeText={setSchedule}
            placeholder="Ex: Seg e Qua 18h–20h, Sáb manhã"
            placeholderTextColor={COLORS.textMuted}
          />
        </Field>

        <Field label="Contato *">
          <TextInput
            style={styles.input}
            value={contact}
            onChangeText={setContact}
            placeholder="Ex: Instagram: @usuario, WhatsApp: (11) 9xxxx-xxxx"
            placeholderTextColor={COLORS.textMuted}
          />
        </Field>

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveBtnText}>{saving ? 'Publicando...' : 'Publicar Monitoria'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: SPACING.md, paddingBottom: SPACING.xl },
  banner: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  bannerTitle: { fontSize: 15, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  bannerText: { fontSize: 13, color: COLORS.primaryDark ?? COLORS.primary, lineHeight: 19 },
  field: { marginBottom: SPACING.md },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.xs },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
  },
  textArea: { height: 120, textAlignVertical: 'top' },
  charCount: { fontSize: 11, color: COLORS.textMuted, textAlign: 'right', marginTop: 4 },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  saveBtnDisabled: { opacity: 0.7 },
  saveBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
