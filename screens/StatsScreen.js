import React, { useState, useCallback } from 'react';
import { SafeAreaView, View, Text, StyleSheet, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { loadItems } from '../utils/storage';

export default function StatsScreen() {
  const [items, setItems] = useState([]);

  useFocusEffect(
    useCallback(() => {
      const fetchStats = async () => {
        const stored = await loadItems();
        setItems(stored);
      };
      fetchStats();
    }, [])
  );

  const totalCount = items.length;
  const boughtCount = items.filter((i) => i.bought).length;
  const pendingCount = totalCount - boughtCount;
  const completionPercent =
    totalCount === 0 ? 0 : Math.round((boughtCount / totalCount) * 100);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Всего продуктов в списке</Text>
          <Text style={styles.statValue}>{totalCount}</Text>
        </View>

        <View style={styles.row}>
          <View style={[styles.statCard, styles.halfCard]}>
            <Text style={styles.statLabel}>Осталось купить</Text>
            <Text style={[styles.statValue, { color: '#e67e22' }]}>
              {pendingCount}
            </Text>
          </View>
          <View style={[styles.statCard, styles.halfCard]}>
            <Text style={styles.statLabel}>Уже в морозилке</Text>
            <Text style={[styles.statValue, { color: '#10ac84' }]}>
              {boughtCount}
            </Text>
          </View>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Процент выполнения покупок</Text>
          <Text style={styles.statValue}>{completionPercent}%</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7f9' },
  content: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
  statCard: {
    backgroundColor: '#ffffff',
    padding: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e8e8',
  },
  halfCard: { flex: 1 },
  statLabel: { fontSize: 14, color: '#7f8c8d', marginBottom: 6 },
  statValue: { fontSize: 26, fontWeight: '700', color: '#2e86de' },
});
