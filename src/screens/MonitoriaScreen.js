import React, { useState, useCallback } from 'react';
import {
  View, FlatList, TouchableOpacity, StyleSheet,
  Text, Alert, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { useUser } from '../contexts/UserContext';
import MonitoriaCard from '../components/MonitoriaCard';
import EmptyState from '../components/EmptyState';

export default function MonitoriaScreen({ navigation }) {
  const db = useSQLiteContext();
  const { user } = useUser();
  const [monitorias, setMonitorias] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { loadMonitorias(); }, []));

  async function loadMonitorias() {
    const rows = await db.getAllAsync('SELECT * FROM monitorias ORDER BY created_at DESC');
    setMonitorias(rows);
  }

  async function onRefresh() {
    setRefreshing(true);
    await loadMonitorias();
    setRefreshing(false);
  }

  function handleLongPress(monitoria) {
    if (monitoria.author_name !== user?.name) return;
    Alert.alert('Excluir monitoria', `Remover "${monitoria.subject}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await db.runAsync('DELETE FROM monitorias WHERE id = ?', [monitoria.id]);
          await loadMonitorias();
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>Monitorias disponíveis</Text>
        <Text style={styles.topSubtitle}>
          {monitorias.length} {monitorias.length === 1 ? 'monitor disponível' : 'monitores disponíveis'}
        </Text>
      </View>

      <FlatList
        data={monitorias}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <MonitoriaCard
            monitoria={item}
            onPress={() => {}}
            onLongPress={() => handleLongPress(item)}
          />
        )}
        contentContainerStyle={monitorias.length === 0 ? styles.emptyList : styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
        ListEmptyComponent={
          <EmptyState
            icon="school-outline"
            title="Nenhuma monitoria ainda"
            subtitle="Ofereça sua monitoria e ajude outros alunos!"
          />
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateMonitoria')}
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
    paddingVertical: SPACING.md,
  },
  topTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
  topSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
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
