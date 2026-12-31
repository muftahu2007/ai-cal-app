import { Stack } from 'expo-router';

/**
 * Navigation stack for authenticated application screens.
 */
export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
