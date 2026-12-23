// Импорт Platform для проверки устройства (телефон или браузер)
import { Platform } from 'react-native';
// Импорт модуля локальных уведомлений Expo
import * as Notifications from 'expo-notifications';

// Настройка поведения уведомлений на мобильном устройстве (показывать баннер и звук, даже если приложение открыто)
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// Функция отправки уведомления при добавлении нового продукта в список заморозки
export const sendItemAddedNotification = async (productName, quantity) => {
  const title = '❄️ Список заморозки обновлен';
  const body = `Добавлен продукт: «${productName}» (${quantity})`;

  // Если запуск на смартфоне (Android / iOS) — запрашиваем права и шлем системное уведомление
  if (Platform.OS !== 'web') {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status === 'granted') {
        await Notifications.scheduleNotificationAsync({
          content: { title, body },
          trigger: null, // null означает отправить мгновенно
        });
      }
    } catch (e) {
      console.log('Уведомления недоступны на этом устройстве:', e);
    }
  }

  // Возвращаем текст уведомления, чтобы отобразить его также внутри интерфейса экрана
  return `${title}: ${body}`;
};
