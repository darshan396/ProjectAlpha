import React, { useRef, useState, type ComponentRef } from 'react';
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
import s from './LoginScreen.styles';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const signIn = useSession((x) => x.signIn);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (loading) return;
    const trimmedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await request(
        '/auth/login',
        { token: 'mock-token' },
        { method: 'POST', body: JSON.stringify({ email: trimmedEmail, password }) },
      );
      await signIn(trimmedEmail.split('@')[0], res.token, trimmedEmail);
    } catch (e) {
      setError((e as Error).message || 'Could not sign in.');
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = async () => {
    if (loading) return;
    if (process.env.EXPO_PUBLIC_API_URL) {
      setError('Google sign-in is not available yet.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await signIn('athlete', 'mock-google-token', 'athlete@gmail.com');
    } catch (e) {
      setError((e as Error).message || 'Could not sign in with Google.');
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
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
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
            <TigerBadge size={96} />
            <Text style={ui.title}>Project-Alpha</Text>
            <Text style={s.tagline}>Track lifts. Earn XP. Climb the animal ranks.</Text>
          </View>

          <View style={s.form}>
            <View style={s.field}>
              <Text style={ui.label}>Email</Text>
              <TextInput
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
                  autoComplete="current-password"
                  textContentType="password"
                  returnKeyType="done"
                  editable={!loading}
                  onSubmitEditing={submit}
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
              <Text style={ui.buttonText}>{loading ? 'Signing in...' : 'Log in'}</Text>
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
              onPress={googleLogin}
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
              <Text style={ui.buttonSecondaryText}>Continue with Google</Text>
            </Pressable>

            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 4 }}>
              <Text style={ui.muted}>Don't have an account?</Text>
              <Pressable onPress={() => navigation.navigate('Register')} hitSlop={8}>
                <Text style={{ color: colors.volt, fontSize: 14, fontWeight: '600' }}>Sign up</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}