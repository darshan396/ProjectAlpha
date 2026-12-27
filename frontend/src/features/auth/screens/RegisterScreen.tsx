import React, { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import TigerBadge from '../../../components/TigerBadge';
import type { AuthStackParamList } from '../../../navigation/AuthStack';
import { request } from '../../../services/apiClient';
import { useSession } from '../../../store/session';
import { colors } from '../../../theme/colors';
import { ui } from '../../../theme/typography';
import s from './RegisterScreen.styles';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const signIn = useSession((x) => x.signIn);

  const emailRef = useRef<TextInput | null>(null);
  const passwordRef = useRef<TextInput | null>(null);
  const confirmRef = useRef<TextInput | null>(null);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (loading) return;
    const trimmedUser = username.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedUser.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const res = await request(
        '/auth/register',
        { token: 'mock-token' },
        {
          method: 'POST',
          body: JSON.stringify({
            username: trimmedUser,
            email: trimmedEmail,
            password,
          }),
        },
      );
      await signIn(trimmedUser, res.token, trimmedEmail);
    } catch (e) {
      setError((e as Error).message || 'Could not create account.');
    } finally {
      setLoading(false);
    }
  };

  const googleSignUp = async () => {
    if (loading) return;
    if (process.env.EXPO_PUBLIC_API_URL) {
      setError('Google sign-up is not available yet.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await signIn('athlete', 'mock-google-token', 'athlete@gmail.com');
    } catch (e) {
      setError((e as Error).message || 'Could not sign up with Google.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[colors.obsidian, colors.bg, '#0E141B'] as const}
      style={s.flex}
    >
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={[
            s.scroll,
            {
              paddingTop: Math.max(28, insets.top + 16),
              paddingBottom: Math.max(28, insets.bottom + 16),
            },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={s.logo}>
            <TigerBadge size={84} />
            <Text style={ui.title}>Create Account</Text>
            <Text style={s.tagline}>Start at Bull. Train your way to Dragon.</Text>
          </View>

          <View style={s.form}>
            <View style={s.field}>
              <Text style={ui.label}>Username</Text>
              <TextInput
                style={ui.input}
                placeholder="athlete_handle"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                returnKeyType="next"
                editable={!loading}
                onSubmitEditing={() => emailRef.current?.focus()}
                value={username}
                onChangeText={(t) => {
                  setUsername(t);
                  if (error) setError('');
                }}
              />
            </View>

            <View style={s.field}>
              <Text style={ui.label}>Email</Text>
              <TextInput
                ref={emailRef}
                style={ui.input}
                placeholder="you@example.com"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                keyboardType="email-address"
                returnKeyType="next"
                editable={!loading}
                onSubmitEditing={() => passwordRef.current?.focus()}
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  if (error) setError('');
                }}
              />
            </View>

            <View style={s.field}>
              <Text style={ui.label}>Password</Text>
              <View style={s.passwordWrap}>
                <TextInput
                  ref={passwordRef}
                  style={s.passwordInput}
                  placeholder="8+ characters"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="next"
                  editable={!loading}
                  onSubmitEditing={() => confirmRef.current?.focus()}
                  value={password}
                  onChangeText={(t) => {
                    setPassword(t);
                    if (error) setError('');
                  }}
                />
                <Pressable
                  style={s.eyeBtn}
                  onPress={() => setShowPassword((prev) => !prev)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            <View style={s.field}>
              <Text style={ui.label}>Confirm Password</Text>
              <View style={s.passwordWrap}>
                <TextInput
                  ref={confirmRef}
                  style={s.passwordInput}
                  placeholder="Re-enter password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showConfirm}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="done"
                  editable={!loading}
                  onSubmitEditing={submit}
                  value={confirmPassword}
                  onChangeText={(t) => {
                    setConfirmPassword(t);
                    if (error) setError('');
                  }}
                />
                <Pressable
                  style={s.eyeBtn}
                  onPress={() => setShowConfirm((prev) => !prev)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={showConfirm ? 'Hide password' : 'Show password'}
                >
                  <Ionicons
                    name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            {!!error && (
              <View style={s.errorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.danger} />
                <Text style={s.errorText}>{error}</Text>
              </View>
            )}

            <Pressable
              style={[ui.button, loading && s.off]}
              disabled={loading}
              onPress={submit}
              accessibilityRole="button"
              accessibilityState={{ disabled: loading }}
            >
              <Text style={ui.buttonText}>{loading ? 'Creating account...' : 'Sign up'}</Text>
              <Ionicons name="arrow-forward" size={18} color={colors.black} />
            </Pressable>

            <View style={s.dividerRow}>
              <View style={s.dividerLine} />
              <Text style={ui.muted}>OR</Text>
              <View style={s.dividerLine} />
            </View>

            <Pressable
              style={[ui.buttonSecondary, loading && s.off]}
              disabled={loading}
              onPress={googleSignUp}
              accessibilityRole="button"
              accessibilityState={{ disabled: loading }}
            >
              <Svg width={18} height={18} viewBox="0 0 24 24">
                <Path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <Path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <Path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <Path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </Svg>
              <Text style={ui.buttonSecondaryText}>Sign up with Google</Text>
            </Pressable>

            <View style={s.footerRow}>
              <Text style={ui.muted}>Already have an account?</Text>
              <Pressable onPress={() => navigation.navigate('Login')} hitSlop={8}>
                <Text style={s.footerLink}>Log in</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}