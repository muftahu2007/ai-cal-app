import { useSignUp } from '@clerk/expo';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthErrorBanner, OrDivider, PrimaryButton, SecondaryButton } from '@/components/auth/AuthButtons';
import { AuthField } from '@/components/auth/AuthField';
import { AuthScreenLayout } from '@/components/auth/AuthScreenLayout';
import { useSocialAuth } from '@/hooks/useSocialAuth';
import { getClerkErrorMessage } from '@/lib/clerkErrors';

/**
 * Account creation screen with Clerk email verification and hosted social sign-up.
 */
export default function SignUpScreen() {
  const { signUp } = useSignUp();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { isGoogleLoading, handleGoogleAuth } = useSocialAuth({
    mode: 'sign-up',
    onError: setErrorMessage,
  });

  const isAnySocialLoading = isGoogleLoading;

  const handleSignUp = async () => {
    if (!signUp || isSubmitting || isAnySocialLoading) return;

    const trimmedEmail = emailAddress.trim();
    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();

    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter your email address and a password.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const { error } = await signUp.password({
        emailAddress: trimmedEmail,
        password,
        ...(trimmedFirstName ? { firstName: trimmedFirstName } : {}),
        ...(trimmedLastName ? { lastName: trimmedLastName } : {}),
      });

      if (error) {
        setErrorMessage(getClerkErrorMessage(error, 'Could not create your account.'));
        return;
      }

      const { error: sendError } = await signUp.verifications.sendEmailCode();
      if (sendError) {
        setErrorMessage(getClerkErrorMessage(sendError, 'Could not send verification email.'));
        return;
      }

      setSubmittedEmail(trimmedEmail);
      setIsVerifying(true);
    } catch (err) {
      setErrorMessage(getClerkErrorMessage(err, 'Unable to sign up. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerify = async () => {
    if (!signUp || isSubmitting) return;

    const trimmedCode = code.trim();
    if (!trimmedCode) {
      setErrorMessage('Enter the verification code sent to your email.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      if (signUp.status !== 'complete') {
        const { error } = await signUp.verifications.verifyEmailCode({
          code: trimmedCode,
        });

        if (error) {
          setErrorMessage(getClerkErrorMessage(error, 'Invalid or expired verification code.'));
          return;
        }
      }

      const { error: finalizeError } = await signUp.finalize();
      if (finalizeError) {
        setErrorMessage(getClerkErrorMessage(finalizeError, 'Could not activate your session. Please try again.'));
      }
    } catch (err) {
      setErrorMessage(getClerkErrorMessage(err, 'Verification failed. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (!signUp || isSubmitting) return;

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const { error } = await signUp.verifications.sendEmailCode();
      if (error) {
        setErrorMessage(getClerkErrorMessage(error, 'Could not resend verification code.'));
      }
    } catch (err) {
      setErrorMessage(getClerkErrorMessage(err, 'Could not resend verification code.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isVerifying) {
    return (
      <AuthScreenLayout
        title="Verify your email"
        subtitle={`We sent a 6-digit verification code to ${submittedEmail}.`}>
        <AuthErrorBanner message={errorMessage} />

        <AuthField
          label="Verification Code"
          value={code}
          onChangeText={setCode}
          placeholder="123456"
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          returnKeyType="done"
          onSubmitEditing={handleVerify}
        />

        <PrimaryButton
          label="Verify & Continue"
          onPress={handleVerify}
          loading={isSubmitting}
        />

        <SecondaryButton
          label="Resend Code"
          onPress={handleResendCode}
          disabled={isSubmitting}
        />

        <Pressable
          onPress={() => {
            setIsVerifying(false);
            setSubmittedEmail('');
            setErrorMessage(null);
          }}
          accessibilityRole="button"
          style={styles.backLinkButton}>
          <Text style={styles.footerLink}>Use a different email</Text>
        </Pressable>
      </AuthScreenLayout>
    );
  }

  return (
    <AuthScreenLayout
      title="Create Account"
      subtitle="Sign up to get started">
      <AuthErrorBanner message={errorMessage} />

      <View style={styles.nameRow}>
        <AuthField
          value={firstName}
          onChangeText={setFirstName}
          placeholder="First Name"
          autoCapitalize="words"
          autoComplete="given-name"
          textContentType="givenName"
          returnKeyType="next"
          containerStyle={styles.nameField}
        />
        <AuthField
          value={lastName}
          onChangeText={setLastName}
          placeholder="Last Name"
          autoCapitalize="words"
          autoComplete="family-name"
          textContentType="familyName"
          returnKeyType="next"
          containerStyle={styles.nameField}
        />
      </View>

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
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onSubmitEditing={handleSignUp}
      />

      <PrimaryButton
        label="Sign Up"
        onPress={handleSignUp}
        loading={isSubmitting}
        disabled={isAnySocialLoading}
      />

      {/* Required for sign-up flows on Expo web; ignored on native */}
      <View nativeID="clerk-captcha" />

      <OrDivider />

      <SecondaryButton
        label="Sign in with Google"
        onPress={handleGoogleAuth}
        loading={isGoogleLoading}
        disabled={isSubmitting}
        showGoogleBadge
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <Link href="./sign-in" asChild>
          <Pressable hitSlop={8}>
            <Text style={styles.footerLink}>Sign In</Text>
          </Pressable>
        </Link>
      </View>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  nameRow: {
    flexDirection: 'row',
    gap: 12,
  },
  nameField: {
    flex: 1,
  },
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
  backLinkButton: {
    alignItems: 'center',
    paddingVertical: 6,
  },
});
