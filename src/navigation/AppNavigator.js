import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';

import { useUser } from '../contexts/UserContext';
import { COLORS } from '../constants/theme';

import OnboardingScreen from '../screens/OnboardingScreen';
import FeedScreen from '../screens/FeedScreen';
import PostDetailScreen from '../screens/PostDetailScreen';
import CreateEditPostScreen from '../screens/CreateEditPostScreen';
import MonitoriaScreen from '../screens/MonitoriaScreen';
import CreateMonitoriaScreen from '../screens/CreateMonitoriaScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();
const FeedStack = createNativeStackNavigator();
const MonitoriaStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();

const stackScreenOptions = {
  headerStyle: { backgroundColor: COLORS.primary },
  headerTintColor: '#fff',
  headerTitleStyle: { fontWeight: '700' },
};

function FeedStackNavigator() {
  return (
    <FeedStack.Navigator screenOptions={stackScreenOptions}>
      <FeedStack.Screen name="Feed" component={FeedScreen} options={{ title: 'MonitorIA' }} />
      <FeedStack.Screen name="PostDetail" component={PostDetailScreen} options={{ title: 'Publicação' }} />
      <FeedStack.Screen
        name="CreateEditPost"
        component={CreateEditPostScreen}
        options={({ route }) => ({ title: route.params?.post ? 'Editar' : 'Nova Publicação' })}
      />
    </FeedStack.Navigator>
  );
}

function MonitoriaStackNavigator() {
  return (
    <MonitoriaStack.Navigator screenOptions={stackScreenOptions}>
      <MonitoriaStack.Screen name="Monitoria" component={MonitoriaScreen} options={{ title: 'Monitorias' }} />
      <MonitoriaStack.Screen name="CreateMonitoria" component={CreateMonitoriaScreen} options={{ title: 'Oferecer Monitoria' }} />
    </MonitoriaStack.Navigator>
  );
}

function ProfileStackNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={stackScreenOptions}>
      <ProfileStack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Meu Perfil' }} />
    </ProfileStack.Navigator>
  );
}

export default function AppNavigator() {
  const db = useSQLiteContext();
  const { user, setUser } = useUser();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    const nameRow = await db.getFirstAsync('SELECT value FROM settings WHERE key = ?', ['user_name']);
    const courseRow = await db.getFirstAsync('SELECT value FROM settings WHERE key = ?', ['user_course']);
    const periodRow = await db.getFirstAsync('SELECT value FROM settings WHERE key = ?', ['user_period']);
    if (nameRow?.value) {
      setUser({ name: nameRow.value, course: courseRow?.value ?? '', period: periodRow?.value ?? '' });
    }
    setLoading(false);
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!user) {
    return <OnboardingScreen onComplete={(u) => setUser(u)} />;
  }

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: { borderTopColor: COLORS.border, backgroundColor: COLORS.surface },
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            FeedTab: focused ? 'newspaper' : 'newspaper-outline',
            MonitoriaTab: focused ? 'school' : 'school-outline',
            ProfileTab: focused ? 'person' : 'person-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="FeedTab" component={FeedStackNavigator} options={{ title: 'Feed' }} />
      <Tab.Screen name="MonitoriaTab" component={MonitoriaStackNavigator} options={{ title: 'Monitoria' }} />
      <Tab.Screen name="ProfileTab" component={ProfileStackNavigator} options={{ title: 'Perfil' }} />
    </Tab.Navigator>
  );
}
