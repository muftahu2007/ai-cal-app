import { useClerk, useSignIn, useSignUp } from '@clerk/expo';
import { useSSO } from '@clerk/expo/experimental';
import { useHostedAuth } from '@clerk/expo/hosted-auth';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Platform } from 'react-native';

import { getClerkErrorMessage } from '@/lib/clerkErrors';

WebBrowser.maybeCompleteAuthSession();

interface UseSocialAuthOptions {
  mode: 'sign-in' | 'sign-up';
  onError: (message: string | null) => void;
}

/**
 * Shared social and hosted-browser authentication handlers for sign-in and sign-up screens.
 */
export function useSocialAuth({ mode, onError }: UseSocialAuthOptions) {
  const { redirectToSignIn, redirectToSignUp } = useClerk();
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const { startSSOFlow } = useSSO();
  const { startHostedAuth } = useHostedAuth();

  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isHostedLoading, setIsHostedLoading] = useState(false);

  const handleGoogleAuth = async () => {
    if (isGoogleLoading || isHostedLoading) return;

    onError(null);
    setIsGoogleLoading(true);

    try {
      if (Platform.OS === 'web') {
        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        const redirectUrl = origin ? `${origin}/` : '/';
        const redirectCallbackUrl = origin ? `${origin}/sso-callback` : '/sso-callback';
        const ssoResult =
          mode === 'sign-up'
            ? await signUp?.sso({ strategy: 'oauth_google', redirectUrl, redirectCallbackUrl })
            : await signIn?.sso({ strategy: 'oauth_google', redirectUrl, redirectCallbackUrl });

        if (!ssoResult) {
          onError('Authentication is still loading. Please try again.');
        } else if (ssoResult.error) {
          onError(getClerkErrorMessage(ssoResult.error, 'Google sign-in failed.'));
        }
        return;
      }

      const isExpoGo =
        Constants.appOwnership === 'expo' ||
        Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
      const expoGoHost = Constants.expoGoConfig?.debuggerHost;
      const redirectUrl =
        isExpoGo && expoGoHost
          ? `exp://${expoGoHost}/--/sso-callback`
          : Linking.createURL('sso-callback');
      console.log('[Google SSO] isExpoGo:', isExpoGo, 'redirectUrl:', redirectUrl);

      const { createdSessionId, authSessionResult, signIn: ssoSignIn, signUp: ssoSignUp } = await startSSOFlow({
        strategy: 'oauth_google',
        redirectUrl,
      });
      console.log('[Google SSO] result:', {
        type: authSessionResult?.type,
        createdSessionId,
        signInStatus: ssoSignIn?.status,
        signUpStatus: ssoSignUp?.status,
      });

      const hasSession = Boolean(
        createdSessionId || ssoSignIn?.existingSession || ssoSignUp?.existingSession,
      );

      if (authSessionResult?.type === 'success' && !hasSession) {
        onError(
          'Google sign-in returned without an active session. Check your Clerk Dashboard settings (e.g., disable extra required sign-up fields like username or password).',
        );
      }
    } catch (err) {
      onError(getClerkErrorMessage(err, 'Google sign-in was cancelled or failed.'));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleHostedAuth = async () => {
    if (isHostedLoading || isGoogleLoading) return;

    onError(null);
    setIsHostedLoading(true);

    try {
      if (Platform.OS === 'web') {
        const redirectUrl = typeof window !== 'undefined' ? window.location.origin : undefined;
        if (mode === 'sign-in') {
          await redirectToSignIn(redirectUrl ? { redirectUrl } : undefined);
        } else {
          await redirectToSignUp(redirectUrl ? { redirectUrl } : undefined);
        }
        return;
      }

      // Omit redirectUrl on native so @clerk/expo uses its registered hosted-callback scheme.
      const { createdSessionId, authSessionResult } = await startHostedAuth({ mode });

      if (authSessionResult?.type === 'success' && !createdSessionId) {
        onError('Browser authentication finished without creating a session. Please try again.');
      }
    } catch (err) {
      onError(getClerkErrorMessage(err, 'Browser authentication was cancelled or failed.'));
    } finally {
      setIsHostedLoading(false);
    }
  };

  return {
    isGoogleLoading,
    isHostedLoading,
    handleGoogleAuth,
    handleHostedAuth,
  };
}
