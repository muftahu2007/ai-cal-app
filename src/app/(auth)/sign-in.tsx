import { useClerk, useSignIn } from '@clerk/expo';
import { useHostedAuth } from '@clerk/expo/hosted-auth';
import { Link, type Href, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthErrorBanner, OrDivider, PrimaryButton, SecondaryButton } from '@/components/auth/AuthButtons';
import { AuthField } from '@/components/auth/AuthField';
import { AuthScreenLayout } from '@/components/auth/AuthScreenLayout';
import { getClerkErrorMessage } from '@/lib/clerkErrors';

/**
 * Email/password and hosted browser sign-in screen powered by Clerk.
 */
export default function SignInScreen() {
  const { signIn } = useSignIn();
  const { redirectToSignIn } = useClerk();
  const { startHostedAuth } = useHostedAuth();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isHostedLoading, setIsHostedLoading] = useState(false);
  const completedCredentialsRef = useRef<{ email: string; password: string } | null>(null);

  const handleSignIn = async () => {
    if (!signIn || isSubmitting) return;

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

  const handleHostedSignIn = async () => {
    if (isHostedLoading || isSubmitting) return;

    setErrorMessage(null);
    setIsHostedLoading(true);

    try {
      if (Platform.OS === 'web') {
        await redirectToSignIn();
        return;
      }
      await startHostedAuth({ mode: 'sign-in' });
    } catch (err) {
      setErrorMessage(getClerkErrorMessage(err, 'Browser sign-in was cancelled or failed.'));
    } finally {
      setIsHostedLoading(false);
    }
  };

  return (
    <AuthScreenLayout
      title="Welcome back"
      subtitle="Sign in to track your daily meals, macros, and AI calorie insights.">
      <AuthErrorBanner message={errorMessage} />

      <AuthField
        label="Email"
        value={emailAddress}
        onChangeText={setEmailAddress}
        placeholder="you@example.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="next"
      />

      <AuthField
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password"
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
        disabled={isHostedLoading}
      />

      <OrDivider />

      <SecondaryButton
        label="Continue with Browser / Social"
        onPress={handleHostedSignIn}
        loading={isHostedLoading}
        disabled={isSubmitting}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Don&apos;t have an account? </Text>
        <Link href="./sign-up" asChild>
          <Pressable hitSlop={8}>
            <Text style={styles.footerLink}>Sign up</Text>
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
    marginTop: 6,
  },
  footerText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  footerLink: {
    color: '#6EE7B7',
    fontSize: 14,
    fontWeight: '700',
  },
});
