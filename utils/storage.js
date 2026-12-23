// Импорт локального хранилища AsyncStorage для сохранения списка продуктов на устройстве
import AsyncStorage from '@react-native-async-storage/async-storage';

// Уникальный ключ, под которым хранится список заморозки в памяти устройства
const KEY = '@freezer_list_items';

// 1. Загрузка всех продуктов из памяти
export const loadItems = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Ошибка чтения списка заморозки:', e);
    return [];
  }
};

// 2. Добавление нового продукта (иммутабельно через spread-оператор)
export const saveItem = async (newItem) => {
  try {
    const items = await loadItems();
    const updated = [...items, newItem];
    await AsyncStorage.setItem(KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Ошибка сохранения продукта:', e);
  }
};

// 3. Редактирование существующего продукта (или переключение отметки «Куплено»)
export const updateItem = async (updatedItem) => {
  try {
    const items = await loadItems();
    // Проходим по массиву методом map: находим продукт с нужным id и заменяем его обновленным
    const updated = items.map((item) =>
      item.id === updatedItem.id ? updatedItem : item
    );
    await AsyncStorage.setItem(KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Ошибка обновления продукта:', e);
  }
};

// 4. Удаление продукта по его id
export const deleteItem = async (id) => {
  try {
    const items = await loadItems();
    const updated = items.filter((item) => item.id !== id);
    await AsyncStorage.setItem(KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Ошибка удаления продукта:', e);
  }
};
