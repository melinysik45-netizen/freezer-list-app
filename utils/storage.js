import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@app_items';

export const loadItems = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

export const saveItem = async (item) => {
  const items = await loadItems();
  await AsyncStorage.setItem(KEY, JSON.stringify([...items, item]));
};

export const deleteItem = async (id) => {
  const items = await loadItems();
  await AsyncStorage.setItem(KEY, JSON.stringify(items.filter(i => i.id !== id)));
};
