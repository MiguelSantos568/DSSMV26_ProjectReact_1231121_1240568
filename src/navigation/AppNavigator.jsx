// Navegação da app: Drawer por cima, Tab no meio, Stack dentro de cada separador
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Text } from 'react-native';

import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import LibraryScreen from '../screens/LibraryScreen';
import MovieDetailScreen from '../screens/MovieDetailScreen';
import BoxScreen from '../screens/BoxScreen';
import AboutScreen from '../screens/AboutScreen';
import { COLORS } from '../config/constants';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: COLORS.secondary },
  headerTintColor: COLORS.text,
  headerTitleStyle: { fontWeight: 'bold' },
  contentStyle: { backgroundColor: COLORS.primary },
};

// Stack navigator do separador Início
function HomeStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Início' }} />
      <Stack.Screen name="MovieDetail" component={MovieDetailScreen} options={{ title: 'Detalhes' }} />
    </Stack.Navigator>
  );
}

// Stack navigator do separador Pesquisar
function SearchStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Pesquisar' }} />
      <Stack.Screen name="MovieDetail" component={MovieDetailScreen} options={{ title: 'Detalhes' }} />
    </Stack.Navigator>
  );
}

// Stack navigator do separador Biblioteca
function LibraryStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Library" component={LibraryScreen} options={{ title: 'Biblioteca' }} />
      <Stack.Screen name="MovieDetail" component={MovieDetailScreen} options={{ title: 'Detalhes' }} />
    </Stack.Navigator>
  );
}

// Tab Navigator (separadores inferiores)
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: COLORS.secondary, borderTopColor: COLORS.border },
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.textSecondary,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{
          title: 'Início',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>🏠</Text>,
        }}
      />
      <Tab.Screen
        name="SearchTab"
        component={SearchStack}
        options={{
          title: 'Pesquisar',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>🔍</Text>,
        }}
      />
      <Tab.Screen
        name="LibraryTab"
        component={LibraryStack}
        options={{
          title: 'Biblioteca',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>🎬</Text>,
        }}
      />
    </Tab.Navigator>
  );
}

// Drawer (menu lateral) — envolve tudo e dá acesso ao ecrã Sobre
function AppNavigator() {
  return (
    <NavigationContainer>
      <Drawer.Navigator
        screenOptions={{
          drawerStyle: { backgroundColor: COLORS.secondary },
          drawerActiveTintColor: COLORS.accent,
          drawerInactiveTintColor: COLORS.textSecondary,
          headerStyle: { backgroundColor: COLORS.secondary },
          headerTintColor: COLORS.text,
        }}
      >
        <Drawer.Screen
          name="Main"
          component={MainTabs}
          options={{ title: 'Biblioteca de Filmes', drawerLabel: 'Início' }}
        />
        <Drawer.Screen
          name="Boxes"
          component={BoxScreen}
          options={{ title: 'Caixas de armazenamento', drawerLabel: 'Caixas' }}
        />
        <Drawer.Screen
          name="About"
          component={AboutScreen}
          options={{ title: 'Sobre', drawerLabel: 'Sobre a App' }}
        />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}

export default AppNavigator;
