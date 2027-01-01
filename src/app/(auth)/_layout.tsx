import { Stack } from 'expo-router';

/**
 * Navigation stack for unauthenticated sign-in and sign-up screens.
 */
export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="sign-up" />
    </Stack>
  );
}
