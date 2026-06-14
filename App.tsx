import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CountScanScreen } from './src/screens/CountScanScreen';
import { CountSessionDetailScreen } from './src/screens/CountSessionDetailScreen';
import { CountSessionsScreen } from './src/screens/CountSessionsScreen';
import { ExportScreen } from './src/screens/ExportScreen';
import { ItemFormScreen } from './src/screens/ItemFormScreen';
import { ItemsScreen } from './src/screens/ItemsScreen';
import { ScanScreen } from './src/screens/ScanScreen';
import { SetupScreen } from './src/screens/SetupScreen';
import { StoreProvider, useStore } from './src/store/StoreContext';
import { colors } from './src/theme';
import {
  CountsStackParamList,
  ItemsStackParamList,
  TabParamList,
} from './src/navigation/types';

const ItemsStack = createNativeStackNavigator<ItemsStackParamList>();
const CountsStack = createNativeStackNavigator<CountsStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const screenHeaderStyle = {
  headerStyle: { backgroundColor: colors.surface },
  headerTitleStyle: { color: colors.text },
  headerTintColor: colors.primary,
} as const;

function ItemsStackNavigator() {
  return (
    <ItemsStack.Navigator screenOptions={screenHeaderStyle}>
      <ItemsStack.Screen
        name="ItemsList"
        component={ItemsScreen}
        options={{ title: 'Stock items' }}
      />
      <ItemsStack.Screen name="ItemForm" component={ItemFormScreen} />
      <ItemsStack.Screen
        name="Scan"
        component={ScanScreen}
        options={{ title: 'Scan code' }}
      />
    </ItemsStack.Navigator>
  );
}

function CountsStackNavigator() {
  return (
    <CountsStack.Navigator screenOptions={screenHeaderStyle}>
      <CountsStack.Screen
        name="CountSessions"
        component={CountSessionsScreen}
        options={{ title: 'Stock counts' }}
      />
      <CountsStack.Screen name="CountSessionDetail" component={CountSessionDetailScreen} />
      <CountsStack.Screen
        name="CountScan"
        component={CountScanScreen}
        options={{ title: 'Scan to count' }}
      />
    </CountsStack.Navigator>
  );
}

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ color, size }) => {
          const icons: Record<keyof TabParamList, keyof typeof Ionicons.glyphMap> = {
            ItemsTab: 'cube-outline',
            CountsTab: 'clipboard-outline',
            SetupTab: 'options-outline',
            ExportTab: 'download-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="ItemsTab"
        component={ItemsStackNavigator}
        options={{ title: 'Items' }}
      />
      <Tab.Screen
        name="CountsTab"
        component={CountsStackNavigator}
        options={{ title: 'Counts' }}
      />
      <Tab.Screen
        name="SetupTab"
        component={SetupScreen}
        options={{ title: 'Setup', headerShown: true, ...screenHeaderStyle }}
      />
      <Tab.Screen
        name="ExportTab"
        component={ExportScreen}
        options={{ title: 'Export', headerShown: true, ...screenHeaderStyle }}
      />
    </Tab.Navigator>
  );
}

function Root() {
  const { isLoading } = useStore();
  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  return (
    <NavigationContainer>
      <Tabs />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
