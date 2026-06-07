import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { useUser } from '../contexts/UserContext';

const CATEGORIES = ['Pergunta', 'Dica', 'Material'];

export default function CreateEditPostScreen({ route, navigation }) {
  const editingPost = route.params?.post ?? null;
  const db = useSQLiteContext();
  const { user } = useUser();

  const [title, setTitle] = useState(editingPost?.title ?? '');
  const [content, setContent] = useState(editingPost?.content ?? '');
  const [category, setCategory] = useState(editingPost?.category ?? 'Pergunta');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!title.trim()) { Alert.alert('Atenção', 'Informe um título.'); return; }
    if (!content.trim()) { Alert.alert('Atenção', 'Informe o conteúdo.'); return; }

    setSaving(true);
    const now = Date.now();

    if (editingPost) {
      await db.runAsync(
        'UPDATE posts SET title = ?, content = ?, category = ?, updated_at = ? WHERE id = ?',
        [title.trim(), content.trim(), category, now, editingPost.id]
      );
    } else {
      await db.runAsync(
        'INSERT INTO posts (title, content, category, author_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        [title.trim(), content.trim(), category, user.name, now, now]
      );
    }

    setSaving(false);
    navigation.goBack();
  }

  const catColors = COLORS.categories[category];

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.field}>
          <Text style={styles.label}>Categoria</Text>
          <View style={styles.categoryRow}>
            {CATEGORIES.map((cat) => {
              const c = COLORS.categories[cat];
              const isSelected = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catChip,
                    isSelected && { backgroundColor: c.bg, borderColor: c.text },
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.catChipText, isSelected && { color: c.text }]}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Título *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder={
              category === 'Pergunta' ? 'Ex: Como resolver integrais por partes?' :
              category === 'Dica' ? 'Ex: Dica para memorizar fórmulas de física' :
              'Ex: Resumo de Cálculo I — Derivadas'
            }
            placeholderTextColor={COLORS.textMuted}
            maxLength={100}
          />
          <Text style={styles.charCount}>{title.length}/100</Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Conteúdo *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={content}
            onChangeText={setContent}
            placeholder="Escreva aqui o conteúdo da sua publicação..."
            placeholderTextColor={COLORS.textMuted}
            multiline
            maxLength={2000}
            textAlignVertical="top"
          />
          <Text style={styles.charCount}>{content.length}/2000</Text>
        </View>

        <View style={styles.previewHeader}>
          <Text style={styles.label}>Pré-visualização</Text>
        </View>
        <View style={styles.preview}>
          <View style={[styles.previewTag, { backgroundColor: catColors.bg }]}>
            <Text style={[styles.previewTagText, { color: catColors.text }]}>{category}</Text>
          </View>
          <Text style={styles.previewTitle} numberOfLines={2}>{title || 'Título da publicação'}</Text>
          <Text style={styles.previewContent} numberOfLines={3}>{content || 'Conteúdo da publicação...'}</Text>
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveBtnText}>{saving ? 'Salvando...' : editingPost ? 'Salvar alterações' : 'Publicar'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: SPACING.md, paddingBottom: SPACING.xl },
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
  textArea: { height: 160, textAlignVertical: 'top' },
  charCount: { fontSize: 11, color: COLORS.textMuted, textAlign: 'right', marginTop: 4 },
  categoryRow: { flexDirection: 'row', gap: SPACING.sm },
  catChip: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  catChipText: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  previewHeader: { marginBottom: SPACING.xs },
  preview: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  previewTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.xs,
  },
  previewTagText: { fontSize: 11, fontWeight: '700' },
  previewTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  previewContent: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.7 },
  saveBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
