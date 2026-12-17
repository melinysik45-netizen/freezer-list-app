import React, { useState, useCallback } from 'react';
import { Text, StyleSheet, SafeAreaView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { loadItems } from '../utils/storage';

export default function StatsScreen() {
  const [data, setData] = useState([]);
  useFocusEffect(useCallback(() => { loadItems().then(setData); }, []));
  const average = data.length === 0
    ? '0.00'
    : (data.reduce((s, i) => s + i.value, 0) / data.length).toFixed(2);
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.label}>Всего записей: {data.length}</Text>
      <Text style={styles.label}>Среднее значение: {average}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  label: { fontSize: 20, marginVertical: 8 },
});
