// Импорт React и хука useState для хранения текста подсказки на экране
import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
// Импорт библиотеки Expo для работы со сканером отпечатка пальца и Face ID
import * as LocalAuthentication from 'expo-local-authentication';

export default function AuthScreen({ navigation }) {
  // Текст, который видит пользователь на карточке входа
  const [statusMessage, setStatusMessage] = useState(
    'Подтвердите личность для доступа к списку заморозки'
  );

  // Функция проверки биометрии при нажатии на синюю кнопку
  const handleBiometricAuth = async () => {
    // 1. Проверка платформы: в браузере на ноутбуке нет сканера отпечатка
    if (Platform.OS === 'web') {
      setStatusMessage(
        'В браузере сканер биометрии недоступен. Используйте кнопку «Демо-вход» ниже.'
      );
      return;
    }

    try {
      // 2. Проверяем, есть ли в телефоне сканер и настроен ли он в настройках телефона
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        setStatusMessage(
          'Биометрия не настроена на устройстве. Используйте резервный вход.'
        );
        return;
      }

      // 3. Вызываем системное окно Face ID или сканера отпечатка пальца
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Вход в «Список заморозки»',
        fallbackLabel: 'Использовать код-пароль',
        cancelLabel: 'Отмена',
      });

      // 4. Если телефон подтвердил личность (result.success === true), открываем главный экран
      if (result.success) {
        navigation.replace('Home');
      } else {
        setStatusMessage('Аутентификация не пройдена. Попробуйте снова.');
      }
    } catch (error) {
      setStatusMessage('Ошибка биометрии: ' + error.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.icon}>❄️</Text>
        <Text style={styles.title}>Список заморозки</Text>
        <Text style={styles.subtitle}>{statusMessage}</Text>

        {/* Главная кнопка для входа по отпечатку или Face ID */}
        <TouchableOpacity style={styles.authButton} onPress={handleBiometricAuth}>
          <Text style={styles.authButtonText}>🔒 Войти по биометрии</Text>
        </TouchableOpacity>

        {/* Резервная кнопка для проверки в браузере, где нет физического сканера */}
        <TouchableOpacity
          style={styles.demoButton}
          onPress={() => navigation.replace('Home')}
        >
          <Text style={styles.demoButtonText}>Демо-вход (без сканера)</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eaf2f8',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  icon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1b4f72',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#5d6d7e',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  authButton: {
    backgroundColor: '#2e86de',
    width: '100%',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  authButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  demoButton: {
    backgroundColor: '#f2f4f4',
    width: '100%',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  demoButtonText: {
    color: '#566573',
    fontSize: 14,
    fontWeight: '500',
  },
});
