import { useSignIn } from '@clerk/expo';
import { Link, type Href, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthErrorBanner, OrDivider, PrimaryButton, SecondaryButton } from '@/components/auth/AuthButtons';
import { AuthField } from '@/components/auth/AuthField';
import { AuthScreenLayout } from '@/components/auth/AuthScreenLayout';
import { useSocialAuth } from '@/hooks/useSocialAuth';
import { getClerkErrorMessage } from '@/lib/clerkErrors';

/**
 * Email/password and hosted browser sign-in screen powered by Clerk.
 */
export default function SignInScreen() {
  const { signIn } = useSignIn();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const completedCredentialsRef = useRef<{ email: string; password: string } | null>(null);

  const { isGoogleLoading, isHostedLoading, handleGoogleAuth, handleHostedAuth } = useSocialAuth({
    mode: 'sign-in',
    onError: setErrorMessage,
  });

  const isAnySocialLoading = isGoogleLoading || isHostedLoading;

  const handleSignIn = async () => {
    if (!signIn || isSubmitting || isAnySocialLoading) return;

    const trimmedEmail = emailAddress.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const isSameCompletedAttempt =
        completedCredentialsRef.current?.email === trimmedEmail &&
        completedCredentialsRef.current?.password === password;

      if (signIn.status === 'complete' && !isSameCompletedAttempt) {
        const { error: resetError } = await signIn.reset();
        if (resetError) {
          setErrorMessage(getClerkErrorMessage(resetError, 'Unable to start a new sign-in attempt. Please try again.'));
          return;
        }
        completedCredentialsRef.current = null;
      }

      if (signIn.status !== 'complete') {
        const { error } = await signIn.password({
          emailAddress: trimmedEmail,
          password,
        });

        if (error) {
          setErrorMessage(getClerkErrorMessage(error, 'Invalid email or password.'));
          return;
        }
      }

      if (signIn.status === 'complete') {
        completedCredentialsRef.current = { email: trimmedEmail, password };

        const { error: finalizeError } = await signIn.finalize({
          navigate: ({ session, decorateUrl }) => {
            if (session?.currentTask) return;
            router.replace(decorateUrl('/') as Href);
          },
        });

        if (finalizeError) {
          setErrorMessage(getClerkErrorMessage(finalizeError, 'Could not activate your session. Please try again.'));
        } else {
          completedCredentialsRef.current = null;
        }
      } else {
        completedCredentialsRef.current = null;
        setErrorMessage('Additional verification is required. Try continuing with browser sign-in.');
      }
    } catch (err) {
      setErrorMessage(getClerkErrorMessage(err, 'Unable to sign in. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenLayout
      title="Welcome Back"
      subtitle="Sign in to continue your journey">
      <AuthErrorBanner message={errorMessage} />

      <AuthField
        value={emailAddress}
        onChangeText={setEmailAddress}
        placeholder="Email Address"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="next"
      />

      <AuthField
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        isPassword
        autoCapitalize="none"
        autoComplete="password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={handleSignIn}
      />

      <PrimaryButton
        label="Sign In"
        onPress={handleSignIn}
        loading={isSubmitting}
        disabled={isAnySocialLoading}
      />

      <OrDivider />

      <SecondaryButton
        label="Sign in with Google"
        onPress={handleGoogleAuth}
        loading={isGoogleLoading}
        disabled={isSubmitting || isHostedLoading}
        showGoogleBadge
      />

      <SecondaryButton
        label="Sign in with browser"
        onPress={handleHostedAuth}
        loading={isHostedLoading}
        disabled={isSubmitting || isGoogleLoading}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Don&apos;t have an account? </Text>
        <Link href="./sign-up" asChild>
          <Pressable hitSlop={8}>
            <Text style={styles.footerLink}>Sign Up</Text>
          </Pressable>
        </Link>
      </View>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  footerText: {
    color: '#64748B',
    fontSize: 14,
  },
  footerLink: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
