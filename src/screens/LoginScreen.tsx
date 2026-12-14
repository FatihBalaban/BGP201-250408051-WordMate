
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

import {
  COLORS,
  FONT_SIZES,
  SPACING,
} from '../constants/theme';

import {
  loginUser,
  getAuthErrorMessage,
} from '../services/authService';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'Login'
>;

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  
const handleLogin = async () => {
  if (loading) {
    return;
  }

  let isValid = true;

  setEmailError('');
  setPasswordError('');
  setLoginError('');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email.trim()) {
    setEmailError('E-posta adresi zorunludur.');
    isValid = false;
  } else if (!emailRegex.test(email.trim())) {
    setEmailError('Geçerli bir e-posta adresi gir.');
    isValid = false;
  }

  if (!password) {
    setPasswordError('Şifre zorunludur.');
    isValid = false;
  } else if (password.length < 6) {
    setPasswordError('Şifre en az 6 karakter olmalıdır.');
    isValid = false;
  }

  if (!isValid) {
    return;
  }

  try {
    setLoading(true);

   await loginUser(email, password);
   
  } catch (error) {
    setLoginError(getAuthErrorMessage(error));
  } finally {
    setLoading(false);
  }
};


  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Ionicons
            name="book-outline"
            size={36}
            color={COLORS.surface}
          />
        </View>

        <Text style={styles.title}>Hoş Geldin!</Text>

        <Text style={styles.description}>
          Kelime öğrenmeye kaldığın yerden devam et.
        </Text>

        <Text style={styles.label}>E-posta</Text>

        <TextInput
          style={[
            styles.input,
            emailError ? styles.inputError : null,
          ]}
          placeholder="ornek@email.com"
          placeholderTextColor={COLORS.textSecondary}
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setEmailError('');
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          accessibilityLabel="E-posta"
        />

        {emailError ? (
          <Text style={styles.errorText}>
            {emailError}
          </Text>
        ) : null}

        <Text style={styles.label}>Şifre</Text>

        <View
          style={[
            styles.passwordContainer,
            passwordError ? styles.inputError : null,
          ]}
        >
          <TextInput
            style={styles.passwordInput}
            placeholder="Şifreni gir"
            placeholderTextColor={COLORS.textSecondary}
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setPasswordError('');
            }}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            accessibilityLabel="Şifre"
          />

          <Pressable
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeButton}
            accessibilityRole="button"
            accessibilityLabel={
              showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'
            }
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={24}
              color={COLORS.textSecondary}
            />
          </Pressable>
        </View>

        {passwordError ? (
          <Text style={styles.errorText}>
            {passwordError}
          </Text>
        ) : null}

        
{loginError ? (
  <View style={styles.loginErrorContainer}>
    <Ionicons
      name="alert-circle-outline"
      size={22}
      color={COLORS.error}
    />

    <Text style={styles.loginErrorText}>
      {loginError}
    </Text>
  </View>
) : null}

<Pressable
  style={({ pressed }) => [
    styles.button,
    pressed && styles.pressed,
    loading && styles.disabledButton,
  ]}
  onPress={handleLogin}
  disabled={loading}
  accessibilityRole="button"
  accessibilityState={{ disabled: loading }}
>
  {loading ? (
    <View style={styles.loadingContainer}>
      <ActivityIndicator
        size="small"
        color={COLORS.surface}
      />

      <Text style={styles.buttonText}>
        Giriş yapılıyor...
      </Text>
    </View>
  ) : (
    <Text style={styles.buttonText}>
      Giriş Yap
    </Text>
  )}
</Pressable>


        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Hesabın yok mu?
          </Text>

          <Pressable
            onPress={() => navigation.navigate('Register')}
            accessibilityRole="button"
          >
            <Text style={styles.link}>
              Hesap Oluştur
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flexGrow: 1,
    padding: SPACING.large,
    justifyContent: 'center',
  },
  logoContainer: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: SPACING.large,
  },
  title: {
    fontSize: FONT_SIZES.title,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.small,
  },
  description: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.large,
    lineHeight: 24,
  },
  label: {
    fontSize: FONT_SIZES.medium,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.medium,
    marginBottom: SPACING.small,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: SPACING.medium,
    minHeight: 52,
    fontSize: FONT_SIZES.medium,
    color: COLORS.text,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    minHeight: 52,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: SPACING.medium,
    fontSize: FONT_SIZES.medium,
    color: COLORS.text,
    minHeight: 52,
  },
  eyeButton: {
    padding: SPACING.medium,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.small,
    marginTop: SPACING.small,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: SPACING.medium,
    alignItems: 'center',
    marginTop: SPACING.large,
  },
  buttonText: {
    color: COLORS.surface,
    fontSize: FONT_SIZES.medium,
    fontWeight: 'bold',
  },
  pressed: {
    opacity: 0.7,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.small,
    marginTop: SPACING.large,
  },
  footerText: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
  },
  link: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  disabledButton: {
  opacity: 0.6,
},
loadingContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: SPACING.small,
},
loginErrorContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#FEE2E2',
  borderRadius: 12,
  padding: SPACING.medium,
  marginTop: SPACING.medium,
  gap: SPACING.small,
},
loginErrorText: {
  flex: 1,
  color: COLORS.error,
  fontSize: FONT_SIZES.small,
},
});

