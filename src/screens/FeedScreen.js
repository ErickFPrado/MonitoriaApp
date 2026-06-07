import React, { useState, useEffect, useCallback } from 'react';
import {
  View, FlatList, TouchableOpacity, StyleSheet,
  Text, ScrollView, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { useUser } from '../contexts/UserContext';
import PostCard from '../components/PostCard';
import EmptyState from '../components/EmptyState';

const CATEGORIES = ['Todos', 'Pergunta', 'Dica', 'Material'];

export default function FeedScreen({ navigation }) {
  const db = useSQLiteContext();
  const { user } = useUser();
  const [posts, setPosts] = useState([]);
  const [answerCounts, setAnswerCounts] = useState({});
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { loadPosts(); }, [activeCategory]));

  async function loadPosts() {
    const query =
      activeCategory === 'Todos'
        ? 'SELECT * FROM posts ORDER BY created_at DESC'
        : 'SELECT * FROM posts WHERE category = ? ORDER BY created_at DESC';
    const params = activeCategory === 'Todos' ? [] : [activeCategory];
    const rows = await db.getAllAsync(query, params);
    setPosts(rows);

    const counts = await db.getAllAsync(
      'SELECT post_id, COUNT(*) as count FROM answers GROUP BY post_id'
    );
    const countMap = {};
    counts.forEach((r) => { countMap[r.post_id] = r.count; });
    setAnswerCounts(countMap);
  }

  async function onRefresh() {
    setRefreshing(true);
    await loadPosts();
    setRefreshing(false);
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>Olá, {user?.name?.split(' ')[0]}! 👋</Text>
          <Text style={styles.subtitle}>O que você quer aprender hoje?</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, activeCategory === cat && styles.chipActive]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text style={[styles.chipText, activeCategory === cat && styles.chipTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={posts}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            answerCount={answerCounts[item.id] ?? 0}
            onPress={() => navigation.navigate('PostDetail', { postId: item.id })}
          />
        )}
        contentContainerStyle={posts.length === 0 ? styles.emptyList : styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
        ListEmptyComponent={
          <EmptyState
            icon="chatbubbles-outline"
            title="Nenhuma publicação ainda"
            subtitle="Seja o primeiro a compartilhar uma pergunta ou dica!"
          />
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateEditPost')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    paddingTop: SPACING.sm,
  },
  greeting: { fontSize: 18, fontWeight: '700', color: '#fff' },
  subtitle: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  filterScroll: { maxHeight: 52, backgroundColor: COLORS.primary },
  filterContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
    gap: SPACING.xs,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  chipActive: { backgroundColor: '#fff' },
  chipText: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.9)' },
  chipTextActive: { color: COLORS.primary },
  list: { paddingTop: SPACING.md, paddingBottom: 80 },
  emptyList: { flexGrow: 1, paddingTop: SPACING.md },
  fab: {
    position: 'absolute',
    bottom: SPACING.lg,
    right: SPACING.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
});
