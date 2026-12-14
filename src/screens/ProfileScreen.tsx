
import React, { useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';

import { getAuthErrorMessage } from '../services/authService';

import {
  COLORS,
  FONT_SIZES,
  SPACING,
} from '../constants/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const [loading, setLoading] = useState(false);

  const fullName =
    user?.displayName?.trim() || 'WordMate Kullanıcısı';

  const email = user?.email || 'E-posta bulunamadı';

  const initials = fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join('')
    .toLocaleUpperCase('tr-TR');

  const handleLogout = () => {
    if (loading) {
      return;
    }

    Alert.alert(
      'Çıkış Yap',
      'Hesabından çıkış yapmak istediğine emin misin?',
      [
        {
          text: 'İptal',
          style: 'cancel',
        },
        {
          text: 'Çıkış Yap',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);

              await logout();
            } catch (error) {
              Alert.alert(
                'Hata',
                getAuthErrorMessage(error)
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {initials}
          </Text>
        </View>

        <Text style={styles.fullName}>
          {fullName}
        </Text>

        <Text style={styles.email}>
          {email}
        </Text>

        <View style={styles.statusContainer}>
          <Ionicons
            name="checkmark-circle"
            size={18}
            color={COLORS.success}
          />

          <Text style={styles.statusText}>
            Oturum açık
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>
        Hesap Bilgilerim
      </Text>

      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <View style={styles.iconContainer}>
            <Ionicons
              name="person-outline"
              size={24}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>
              Ad Soyad
            </Text>

            <Text style={styles.infoValue}>
              {fullName}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <View style={styles.iconContainer}>
            <Ionicons
              name="mail-outline"
              size={24}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>
              E-posta adresi
            </Text>

            <Text style={styles.infoValue}>
              {email}
            </Text>
          </View>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.logoutButton,
          pressed && styles.pressed,
          loading && styles.disabledButton,
        ]}
        onPress={handleLogout}
        disabled={loading}
        accessibilityRole="button"
        accessibilityState={{ disabled: loading }}
      >
        {loading ? (
          <ActivityIndicator
            size="small"
            color={COLORS.error}
          />
        ) : (
          <Ionicons
            name="log-out-outline"
            size={24}
            color={COLORS.error}
          />
        )}

        <Text style={styles.logoutButtonText}>
          {loading
            ? 'Çıkış yapılıyor...'
            : 'Çıkış Yap'}
        </Text>
      </Pressable>

      <Text style={styles.versionText}>
        WordMate · v1.0.0
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.medium,
    paddingBottom: SPACING.large,
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.large,
    alignItems: 'center',
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.medium,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  fullName: {
    fontSize: FONT_SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  email: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
    marginTop: SPACING.small,
    textAlign: 'center',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    marginTop: SPACING.medium,
  },
  statusText: {
    fontSize: FONT_SIZES.small,
    color: COLORS.success,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: FONT_SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.large,
    marginBottom: SPACING.medium,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.medium,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.medium,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: FONT_SIZES.small,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: FONT_SIZES.medium,
    fontWeight: '600',
    color: COLORS.text,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.medium,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    padding: SPACING.medium,
    marginTop: SPACING.large,
    gap: SPACING.small,
  },
  logoutButtonText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.medium,
    fontWeight: 'bold',
  },
  pressed: {
    opacity: 0.8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  versionText: {
    fontSize: FONT_SIZES.small,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.large,
  },
});
