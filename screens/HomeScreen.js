import React, { useState, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { loadItems, updateItem, deleteItem } from '../utils/storage';

export default function HomeScreen({ navigation, route }) {
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  // Фильтр: 'all' (Все), 'pending' (Купить), 'bought' (В морозилке)
  const [filterStatus, setFilterStatus] = useState('all');
  // Сортировка: 'date' (Новые сверху) или 'alpha' (По алфавиту А–Я)
  const [sortBy, setSortBy] = useState('date');
  // Текст всплывающего уведомления внутри интерфейса
  const [bannerText, setBannerText] = useState('');

  // Загрузка списка и показ уведомления при возврате на главный экран
  useFocusEffect(
    useCallback(() => {
      const fetchItems = async () => {
        const stored = await loadItems();
        setItems(stored);
      };
      fetchItems();

      if (route.params?.notificationBanner) {
        setBannerText(route.params.notificationBanner);
        navigation.setParams({ notificationBanner: null });
        const timer = setTimeout(() => setBannerText(''), 4000);
        return () => clearTimeout(timer);
      }
    }, [route.params?.notificationBanner])
  );

  // Переключение статуса «Куплено / В морозилке»
  const handleToggleBought = async (item) => {
    const updated = { ...item, bought: !item.bought };
    const newList = await updateItem(updated);
    if (newList) setItems(newList);
  };

  // Удаление продукта
  const handleDelete = async (id) => {
    const newList = await deleteItem(id);
    if (newList) setItems(newList);
  };

  // 1. Поиск + Фильтрация по статусу
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.trim().toLowerCase());

    if (filterStatus === 'pending') return matchesSearch && !item.bought;
    if (filterStatus === 'bought') return matchesSearch && item.bought;
    return matchesSearch;
  });

  // 2. Сортировка отфильтрованного списка
  const processedItems = [...filteredItems].sort((a, b) => {
    if (sortBy === 'alpha') {
      return a.name.localeCompare(b.name, 'ru');
    }
    return b.createdAt - a.createdAt;
  });

  const renderItem = ({ item }) => (
    <View style={[styles.card, item.bought && styles.cardBought]}>
      {/* Левая часть: отметка статуса + название, количество и категория */}
      <TouchableOpacity
        style={styles.cardMain}
        onPress={() => handleToggleBought(item)}
      >
        <Text style={styles.checkbox}>{item.bought ? '✅' : '⬜'}</Text>
        <View style={styles.cardInfo}>
          <Text
            style={[styles.itemName, item.bought && styles.itemNameBought]}
          >
            {item.name}
          </Text>
          <Text style={styles.itemMeta}>
            {item.category} • {item.quantity}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Правая часть: кнопки редактирования и удаления */}
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => navigation.navigate('Add', { item })}
        >
          <Text style={styles.actionIcon}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.actionIcon}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Всплывающее уведомление о добавлении/обновлении продукта */}
      {bannerText ? (
        <View style={styles.notificationBanner}>
          <Text style={styles.notificationText}>{bannerText}</Text>
        </View>
      ) : null}

      {/* Верхние кнопки навигации */}
      <View style={styles.topButtons}>
        <TouchableOpacity
          style={[styles.navBtn, styles.addBtn]}
          onPress={() => navigation.navigate('Add')}
        >
          <Text style={styles.navBtnText}>+ Добавить</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navBtn, styles.statsBtn]}
          onPress={() => navigation.navigate('Stats')}
        >
          <Text style={styles.navBtnText}>📊 Статистика</Text>
        </TouchableOpacity>
      </View>

      {/* Строка поиска */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Поиск продукта или категории..."
          placeholderTextColor="#95a5a6"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Панель фильтрации и сортировки */}
      <View style={styles.controlsRow}>
        <View style={styles.filterGroup}>
          {[
            { key: 'all', label: 'Все' },
            { key: 'pending', label: 'Купить' },
            { key: 'bought', label: 'В морозилке' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.filterTab,
                filterStatus === tab.key && styles.filterTabActive,
              ]}
              onPress={() => setFilterStatus(tab.key)}
            >
              <Text
                style={[
                  styles.filterText,
                  filterStatus === tab.key && styles.filterTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.sortBtn}
          onPress={() => setSortBy(sortBy === 'date' ? 'alpha' : 'date')}
        >
          <Text style={styles.sortBtnText}>
            {sortBy === 'date' ? '🕒 Дата' : '🔤 А–Я'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Список продуктов */}
      <FlatList
        data={processedItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {items.length === 0
              ? 'Список заморозки пуст. Нажмите «+ Добавить»!'
              : 'По выбранному фильтру или поиску ничего не найдено.'}
          </Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7f9' },
  notificationBanner: {
    backgroundColor: '#1b4f72',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  notificationText: { color: '#ffffff', fontSize: 13, fontWeight: '600' },
  topButtons: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    gap: 10,
  },
  navBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  addBtn: { backgroundColor: '#2e86de' },
  statsBtn: { backgroundColor: '#10ac84' },
  navBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
  searchRow: { paddingHorizontal: 16, marginBottom: 10 },
  searchInput: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d5dbdb',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
    fontSize: 15,
    color: '#2c3e50',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
    gap: 8,
  },
  filterGroup: { flexDirection: 'row', gap: 6, flex: 1 },
  filterTab: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#e5e8e8',
  },
  filterTabActive: { backgroundColor: '#2e86de' },
  filterText: { fontSize: 12, color: '#34495e', fontWeight: '600' },
  filterTextActive: { color: '#ffffff' },
  sortBtn: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#bdc3c7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  sortBtnText: { fontSize: 12, fontWeight: '600', color: '#2c3e50' },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
  },
  cardBought: { backgroundColor: '#ebf5fb', opacity: 0.85 },
  cardMain: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  checkbox: { fontSize: 20, marginRight: 10 },
  cardInfo: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: '600', color: '#2c3e50' },
  itemNameBought: { textDecorationLine: 'line-through', color: '#7f8c8d' },
  itemMeta: { fontSize: 13, color: '#7f8c8d', marginTop: 2 },
  cardActions: { flexDirection: 'row', gap: 6 },
  actionBtn: { padding: 6, backgroundColor: '#f2f4f4', borderRadius: 8 },
  actionIcon: { fontSize: 16 },
  emptyText: {
    textAlign: 'center',
    color: '#7f8c8d',
    fontSize: 15,
    marginTop: 30,
  },
});
