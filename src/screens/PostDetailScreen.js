import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, Alert, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { useUser } from '../contexts/UserContext';
import { formatDate, getInitials } from '../utils/formatters';

export default function PostDetailScreen({ route, navigation }) {
  const { postId } = route.params;
  const db = useSQLiteContext();
  const { user } = useUser();
  const [post, setPost] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [newAnswer, setNewAnswer] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  const catColors = post ? (COLORS.categories[post.category] ?? COLORS.categories.Pergunta) : {};

  useEffect(() => { loadData(); }, []);

  useEffect(() => {
    if (post) {
      navigation.setOptions({
        headerRight: post.author_name === user?.name
          ? () => (
            <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
              <TouchableOpacity onPress={handleEdit}>
                <Ionicons name="pencil-outline" size={20} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDelete} style={{ marginLeft: SPACING.sm }}>
                <Ionicons name="trash-outline" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          )
          : undefined,
      });
    }
  }, [post]);

  async function loadData() {
    const p = await db.getFirstAsync('SELECT * FROM posts WHERE id = ?', [postId]);
    setPost(p);
    const a = await db.getAllAsync(
      'SELECT * FROM answers WHERE post_id = ? ORDER BY created_at ASC', [postId]
    );
    setAnswers(a);
  }

  async function handleSendAnswer() {
    if (!newAnswer.trim()) return;
    setSending(true);
    await db.runAsync(
      'INSERT INTO answers (post_id, content, author_name, created_at) VALUES (?, ?, ?, ?)',
      [postId, newAnswer.trim(), user.name, Date.now()]
    );
    setNewAnswer('');
    setSending(false);
    await loadData();
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }

  async function handleDeleteAnswer(answerId) {
    Alert.alert('Excluir resposta', 'Tem certeza?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await db.runAsync('DELETE FROM answers WHERE id = ?', [answerId]);
          await loadData();
        },
      },
    ]);
  }

  function handleEdit() {
    navigation.navigate('CreateEditPost', { post });
  }

  function handleDelete() {
    Alert.alert('Excluir publicação', 'Esta ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await db.runAsync('DELETE FROM posts WHERE id = ?', [postId]);
          navigation.goBack();
        },
      },
    ]);
  }

  if (!post) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView ref={scrollRef} style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.postCard}>
          <View style={styles.postHeader}>
            <View style={[styles.tag, { backgroundColor: catColors.bg }]}>
              <Text style={[styles.tagText, { color: catColors.text }]}>{post.category}</Text>
            </View>
            <Text style={styles.date}>{formatDate(post.created_at)}</Text>
          </View>
          <Text style={styles.title}>{post.title}</Text>
          <Text style={styles.body}>{post.content}</Text>
          <View style={styles.authorRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(post.author_name)}</Text>
            </View>
            <Text style={styles.authorName}>{post.author_name}</Text>
          </View>
        </View>

        <View style={styles.answersSection}>
          <Text style={styles.sectionTitle}>
            {answers.length === 0
              ? 'Nenhuma resposta ainda'
              : `${answers.length} ${answers.length === 1 ? 'Resposta' : 'Respostas'}`}
          </Text>
          {answers.map((a) => (
            <View key={a.id} style={styles.answerCard}>
              <View style={styles.answerHeader}>
                <View style={styles.authorRow}>
                  <View style={[styles.avatar, styles.answerAvatar]}>
                    <Text style={styles.avatarText}>{getInitials(a.author_name)}</Text>
                  </View>
                  <View>
                    <Text style={styles.answerAuthor}>{a.author_name}</Text>
                    <Text style={styles.answerDate}>{formatDate(a.created_at)}</Text>
                  </View>
                </View>
                {a.author_name === user?.name && (
                  <TouchableOpacity onPress={() => handleDeleteAnswer(a.id)}>
                    <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
                  </TouchableOpacity>
                )}
              </View>
              <Text style={styles.answerContent}>{a.content}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.replyBox}>
        <TextInput
          style={styles.replyInput}
          value={newAnswer}
          onChangeText={setNewAnswer}
          placeholder="Escreva uma resposta..."
          placeholderTextColor={COLORS.textMuted}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!newAnswer.trim() || sending) && styles.sendBtnDisabled]}
          onPress={handleSendAnswer}
          disabled={!newAnswer.trim() || sending}
        >
          <Ionicons name="send" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { flex: 1 },
  content: { padding: SPACING.md, paddingBottom: SPACING.xl },
  postCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  postHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  tag: { paddingHorizontal: SPACING.sm, paddingVertical: 2, borderRadius: RADIUS.full },
  tagText: { fontSize: 11, fontWeight: '700' },
  date: { fontSize: 11, color: COLORS.textMuted },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.sm, lineHeight: 24 },
  body: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 22, marginBottom: SPACING.md },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  answerAvatar: { width: 34, height: 34 },
  avatarText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  authorName: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  answersSection: { gap: SPACING.sm },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.xs },
  answerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  answerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  answerAuthor: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  answerDate: { fontSize: 11, color: COLORS.textMuted },
  answerContent: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20 },
  replyBox: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
    gap: SPACING.sm,
  },
  replyInput: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: 14,
    color: COLORS.text,
    maxHeight: 120,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: { backgroundColor: COLORS.border },
});
