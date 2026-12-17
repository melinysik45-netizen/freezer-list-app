import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Подключаем новый экран AuthScreen и остальные экраны
import AuthScreen from './screens/AuthScreen';
import HomeScreen from './screens/HomeScreen';
import AddScreen from './screens/AddScreen';
import StatsScreen from './screens/StatsScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      {/* Меняем initialRouteName с "Home" на "Auth", чтобы при старте открывался замок */}
      <Stack.Navigator initialRouteName="Auth">
        {/* headerShown: false скрывает верхнюю полоску навигации на экране входа */}
        <Stack.Screen
          name="Auth"
          component={AuthScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: '❄️ Список заморозки' }}
        />
        <Stack.Screen
          name="Add"
          component={AddScreen}
          options={{ title: 'Продукт в морозилку' }}
        />
        <Stack.Screen
          name="Stats"
          component={StatsScreen}
          options={{ title: 'Статистика запасов' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
