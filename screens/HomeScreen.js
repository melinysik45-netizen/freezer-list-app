import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { loadItems, deleteItem } from '../utils/storage';

export default function HomeScreen({ navigation }) {
  const [data, setData] = useState([]);
  useFocusEffect(useCallback(() => { loadItems().then(setData); }, []));
  const handleDelete = async (id) => {
    await deleteItem(id);
    setData(data.filter(i => i.id !== id));
  };
  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Add')}>
        <Text style={styles.buttonText}>+ Добавить</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Stats')}>
        <Text style={styles.buttonText}>Статистика</Text>
      </TouchableOpacity>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => handleDelete(item.id)}>
            <View style={styles.item}>
              <Text>{item.title} — {item.value}</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Список пуст</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  button: { backgroundColor: '#007BFF', padding: 12, borderRadius: 6, marginBottom: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  item: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#ccc' },
  empty: { textAlign: 'center', marginTop: 32, color: '#888' },
});
