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
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TigerBadge from '../../../components/TigerBadge';
import { request } from '../../../services/apiClient';
import { useSession } from '../../../store/session';
import { colors } from '../../../theme/colors';
import { ui } from '../../../theme/typography';
import s from './LoginScreen.styles';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const signIn = useSession((x) => x.signIn);
  const passwordRef = useRef<TextInput | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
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
      const displayName = name.trim() || trimmedEmail.split('@')[0];
      await signIn(displayName, res.token, trimmedEmail);
    } catch (e) {
      setError((e as Error).message || 'Could not sign in.');
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await signIn('Alex', 'demo-token', 'alex@project-alpha.app');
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
            { paddingTop: Math.max(28, insets.top + 16), paddingBottom: Math.max(28, insets.bottom + 16) },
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
              <Text style={ui.label}>Display name (optional)</Text>
              <TextInput
                style={ui.input}
                placeholder="Your athlete name"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="words"
                returnKeyType="next"
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={s.field}>
              <Text style={ui.label}>Email</Text>
              <TextInput
                style={ui.input}
                placeholder="you@example.com"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                returnKeyType="next"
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
                  placeholder="6+ characters"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  returnKeyType="done"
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

            <Pressable style={[ui.button, loading && s.off]} disabled={loading} onPress={submit}>
              <Text style={ui.buttonText}>{loading ? 'Signing in...' : 'Log in'}</Text>
              <Ionicons name="arrow-forward" size={18} color={colors.black} />
            </Pressable>

            <View style={s.dividerRow}>
              <View style={s.dividerLine} />
              <Text style={ui.muted}>OR</Text>
              <View style={s.dividerLine} />
            </View>

            <Pressable style={[ui.buttonSecondary, loading && s.off]} disabled={loading} onPress={demoLogin}>
              <Ionicons name="flash" size={16} color={colors.volt} />
              <Text style={ui.buttonSecondaryText}>Continue as demo athlete</Text>
            </Pressable>
          </View>

          <Text style={s.hint}>
            Frontend demo mode active — any valid email and 6+ character password works locally.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}
