import { useClerk, useUser } from '@clerk/expo';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SecondaryButton } from '@/components/auth/AuthButtons';

/**
 * Authenticated home screen placeholder for AI Cal Track.
 */
export default function HomeScreen() {
  const { user } = useUser();
  const { signOut } = useClerk();

  const displayName = user?.firstName ?? user?.primaryEmailAddress?.emailAddress ?? 'there';

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.badge}>Signed In</Text>
          <Text style={styles.title}>Hello, {displayName}</Text>
          <Text style={styles.subtitle}>
            Your Clerk session is active and protected routes are working. You&apos;re ready to
            build the AI calorie tracker dashboard here.
          </Text>
          <SecondaryButton label="Sign Out" onPress={() => signOut()} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0B1117',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    backgroundColor: '#111923',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 24,
    gap: 14,
  },
  badge: {
    alignSelf: 'flex-start',
    color: '#6EE7B7',
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 12,
    fontWeight: '700',
    overflow: 'hidden',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: '#94A3B8',
    marginBottom: 6,
  },
});
