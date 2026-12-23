import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
// Импорт функций сохранения и обновления из локального хранилища
import { saveItem, updateItem } from '../utils/storage';
// Импорт функции отправки уведомления при добавлении нового продукта
import { sendItemAddedNotification } from '../utils/notifications';

const CATEGORIES = ['Мясо и рыба', 'Овощи и ягоды', 'Полуфабрикаты', 'Другое'];

export default function AddScreen({ navigation, route }) {
  // Проверяем, передан ли существующий продукт для редактирования
  const existingItem = route.params?.item || null;
  const isEditMode = Boolean(existingItem);

  // Состояния полей формы (если редактирование — подставляем текущие значения)
  const [name, setName] = useState(existingItem ? existingItem.name : '');
  const [quantity, setQuantity] = useState(
    existingItem ? existingItem.quantity : ''
  );
  const [category, setCategory] = useState(
    existingItem ? existingItem.category : CATEGORIES[0]
  );
  const [error, setError] = useState('');

  // Обработка сохранения (создание или обновление записи)
  const handleSave = async () => {
    const trimmedName = name.trim();
    const trimmedQuantity = quantity.trim() || '1 шт.';

    // Валидация: название продукта не должно быть пустым
    if (!trimmedName) {
      setError('Пожалуйста, введите название продукта для заморозки.');
      return;
    }

    setError('');

    if (isEditMode) {
      // Режим редактирования: обновляем существующий объект через updateItem
      const updated = {
        ...existingItem,
        name: trimmedName,
        quantity: trimmedQuantity,
        category,
      };
      await updateItem(updated);
      navigation.navigate('Home', {
        notificationBanner: `✏️ Продукт «${trimmedName}» успешно обновлён`,
      });
    } else {
      // Режим добавления: создаём новый продукт и отправляем уведомление
      const newItem = {
        id: Date.now().toString(),
        name: trimmedName,
        quantity: trimmedQuantity,
        category,
        bought: false,
        createdAt: Date.now(),
      };
      await saveItem(newItem);
      const notifyText = await sendItemAddedNotification(
        trimmedName,
        trimmedQuantity
      );
      navigation.navigate('Home', { notificationBanner: notifyText });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.form}>
        <Text style={styles.headerTitle}>
          {isEditMode ? 'Редактирование продукта' : 'Новый продукт в список'}
        </Text>

        {/* Вывод ошибки валидации */}
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Поле названия продукта */}
        <Text style={styles.label}>Название продукта *</Text>
        <TextInput
          style={styles.input}
          placeholder="Например: Пельмени домашние или Клубника"
          placeholderTextColor="#95a5a6"
          value={name}
          onChangeText={setName}
        />

        {/* Поле количества / веса */}
        <Text style={styles.label}>Количество или вес</Text>
        <TextInput
          style={styles.input}
          placeholder="Например: 2 уп. или 500 г"
          placeholderTextColor="#95a5a6"
          value={quantity}
          onChangeText={setQuantity}
        />

        {/* Выбор категории заморозки */}
        <Text style={styles.label}>Категория</Text>
        <View style={styles.categoriesWrap}>
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, active && styles.catChipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text
                  style={[
                    styles.catChipText,
                    active && styles.catChipTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Кнопка сохранения */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>
            {isEditMode ? 'Сохранить изменения' : 'Добавить в список'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7f9' },
  form: { padding: 16 },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1b4f72',
    marginBottom: 16,
  },
  errorBox: {
    backgroundColor: '#fadbd8',
    borderLeftWidth: 4,
    borderLeftColor: '#c0392b',
    padding: 12,
    borderRadius: 8,
    marginBottom: 14,
  },
  errorText: { color: '#c0392b', fontWeight: '600', fontSize: 14 },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d5dbdb',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
    color: '#2c3e50',
  },
  categoriesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  catChip: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#bdc3c7',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  catChipActive: {
    backgroundColor: '#2e86de',
    borderColor: '#2e86de',
  },
  catChipText: { color: '#34495e', fontSize: 14, fontWeight: '500' },
  catChipTextActive: { color: '#ffffff', fontWeight: '600' },
  saveButton: {
    backgroundColor: '#2e86de',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
});
