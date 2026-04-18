import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../lib/auth';
import { StatusBar } from 'expo-status-bar';
import { useSettings } from '../hooks/useSettings';
import { View, ActivityIndicator } from 'react-native';
import { COLORS } from '../constants/Theme';

function RootLayoutNav() {
  const { user, loading, isGuest } = useAuth();
  const { hasSeenOnboarding } = useSettings();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (loading || hasSeenOnboarding === null) return;

    const inAuthGroup = segments[0] === '(tabs)' || segments[0] === 'add-tx';
    const inLogin = segments[0] === 'login';
    const inOnboarding = segments[0] === 'onboarding';

    const isAuthenticated = user || isGuest;

    if (!isAuthenticated && !inLogin) {
      // 1. Not logged in -> Go to Login
      router.replace('/login');
    } else if (isAuthenticated && !hasSeenOnboarding && !inOnboarding) {
      // 2. Logged in but no onboarding -> Go to Onboarding
      router.replace('/onboarding');
    } else if (isAuthenticated && hasSeenOnboarding && (inLogin || inOnboarding)) {
      // 3. Logged in and onboarding done -> Go to App
      router.replace('/');
    }
  }, [user, loading, isGuest, hasSeenOnboarding, segments]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="login" />
      <Stack.Screen name="onboarding" />
      <Stack.Screen 
        name="add-tx" 
        options={{ 
          presentation: 'modal',
        }} 
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <RootLayoutNav />
    </AuthProvider>
  );
}
