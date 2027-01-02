import { ClerkProvider, useAuth } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { SplashScreen, Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { FirestoreSyncProvider } from '@/hooks/useSyncUserToFirestore';

SplashScreen.preventAutoHideAsync();

const rawPublishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

if (!rawPublishableKey) {
  throw new Error('Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in .env');
}

const publishableKey: string = rawPublishableKey;

function RootNavigator() {
  const { isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    if (isLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isLoaded]);

  if (!isLoaded) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={Boolean(isSignedIn)}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

/**
 * Root application layout providing Clerk authentication state and protected route stacks.
 */
export default function RootLayout() {
  const [group] = useSegments();

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <FirestoreSyncProvider>
        <StatusBar style={group === '(auth)' ? 'dark' : 'light'} />
        <RootNavigator />
      </FirestoreSyncProvider>
    </ClerkProvider>
  );
}
