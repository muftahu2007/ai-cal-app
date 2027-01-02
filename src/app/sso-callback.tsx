import { useAuth, useClerk } from '@clerk/expo';
import { type Href, Redirect, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

/**
 * Fallback route for OAuth redirect callbacks (completes Clerk web redirects and falls back on native).
 */
export default function SSOCallbackScreen() {
  const { isLoaded, isSignedIn } = useAuth();
  const clerk = useClerk();
  const router = useRouter();
  const handledRef = useRef(false);

  useEffect(() => {
    WebBrowser.maybeCompleteAuthSession();
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || !isLoaded || isSignedIn || handledRef.current) {
      return;
    }

    handledRef.current = true;
    clerk
      .handleRedirectCallback(
        {
          signInForceRedirectUrl: '/',
          signUpForceRedirectUrl: '/',
        },
        async (to) => {
          router.replace(to as Href);
        },
      )
      .catch(() => {
        router.replace('/sign-in');
      });
  }, [clerk, isLoaded, isSignedIn, router]);

  if (isLoaded && (isSignedIn || Platform.OS !== 'web')) {
    return <Redirect href={isSignedIn ? '/' : '/sign-in'} />;
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#10B981" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0B1117',
  },
});
