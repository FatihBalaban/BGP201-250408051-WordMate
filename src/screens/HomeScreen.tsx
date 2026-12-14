
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { TabParamList } from '../navigation/types';

import { useWords } from '../context/WordContext';

import {
  COLORS,
  FONT_SIZES,
  SPACING,
} from '../constants/theme';

type Props = BottomTabScreenProps<TabParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const {
  words,
  loading,
  error,
} = useWords();

  const totalWords = words.length;

  const learnedWords = words.filter(
    (item) => item.learned
  ).length;

  const pendingWords = totalWords - learnedWords;

  const progress =
    totalWords > 0
      ? Math.round((learnedWords / totalWords) * 100)
      : 0;

if (loading) {
  return (
    <View style={styles.firestoreLoadingContainer}>
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
      />

      <Text style={styles.firestoreLoadingText}>
        Kelime istatistiklerin yükleniyor...
      </Text>
    </View>
  );
}

if (error) {
  return (
    <View style={styles.firestoreLoadingContainer}>
      <Ionicons
        name="alert-circle-outline"
        size={48}
        color={COLORS.error}
      />

      <Text style={styles.firestoreErrorText}>
        {error}
      </Text>
    </View>
  );
}

  return (
    <SafeAreaView
      style={styles.container}
      edges={['left', 'right']}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>
          Hoş Geldin! 👋
        </Text>

        <Text style={styles.description}>
          Bugün yeni kelimeler öğrenmeye ne dersin?
        </Text>

        <View style={styles.progressCard}>
          <Text style={styles.progressTitle}>
            Öğrenme İlerlemen
          </Text>

          <View style={styles.progressInfo}>
            <Text style={styles.progressPercent}>
              %{progress}
            </Text>

            <View style={styles.progressDetails}>
              <Text style={styles.progressCount}>
                {learnedWords} / {totalWords}
              </Text>

              <Text style={styles.progressDescription}>
                Kelime öğrenildi
              </Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress}%` },
              ]}
            />
          </View>

          <Text style={styles.motivationText}>
            {totalWords === 0
              ? 'İlk kelimeni kaydederek başla!'
              : progress === 100
              ? 'Harika! Bütün kelimeleri öğrendin.'
              : 'Öğrenmeye devam et!'}
          </Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons
              name="book-outline"
              size={24}
              color={COLORS.primary}
            />

            <Text
              style={[
                styles.statNumber,
                { color: COLORS.primary },
              ]}
            >
              {totalWords}
            </Text>

            <Text style={styles.statLabel}>
              Toplam
            </Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons
              name="checkmark-circle-outline"
              size={24}
              color={COLORS.success}
            />

            <Text
              style={[
                styles.statNumber,
                { color: COLORS.success },
              ]}
            >
              {learnedWords}
            </Text>

            <Text style={styles.statLabel}>
              Öğrenilen
            </Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons
              name="time-outline"
              size={24}
              color="#D97706"
            />

            <Text
              style={[
                styles.statNumber,
                { color: '#D97706' },
              ]}
            >
              {pendingWords}
            </Text>

            <Text style={styles.statLabel}>
              Öğrenilecek
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          Hızlı İşlemler
        </Text>

        <Pressable
          style={({ pressed }) => [
            styles.actionCard,
            pressed && styles.pressed,
          ]}
          onPress={() => navigation.navigate('Search')}
          accessibilityRole="button"
        >
          <View style={styles.iconContainer}>
            <Ionicons
              name="search-outline"
              size={28}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>
              Kelime Ara
            </Text>

            <Text style={styles.actionDescription}>
              Yeni İngilizce kelimeler keşfet.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={22}
            color={COLORS.primary}
          />
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.actionCard,
            pressed && styles.pressed,
          ]}
          onPress={() => navigation.navigate('SavedWords')}
          accessibilityRole="button"
        >
          <View style={styles.iconContainer}>
            <Ionicons
              name="book-outline"
              size={28}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>
              Kelimelerim
            </Text>

            <Text style={styles.actionDescription}>
              Kelime koleksiyonunu tekrar et.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={22}
            color={COLORS.primary}
          />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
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
  title: {
    fontSize: FONT_SIZES.title,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.small,
  },
  description: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
    marginTop: SPACING.small,
    marginBottom: SPACING.large,
    lineHeight: 24,
  },
  progressCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: SPACING.large,
    marginBottom: SPACING.medium,
  },
  progressTitle: {
    fontSize: FONT_SIZES.large,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  progressInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.large,
    marginVertical: SPACING.medium,
  },
  progressPercent: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  progressDetails: {
    flex: 1,
  },
  progressCount: {
    fontSize: FONT_SIZES.large,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  progressDescription: {
    color: '#E0E7FF',
    marginTop: 4,
  },
  progressTrack: {
    height: 10,
    backgroundColor: COLORS.secondary,
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 10,
  },
  motivationText: {
    color: '#E0E7FF',
    fontSize: FONT_SIZES.small,
    marginTop: SPACING.medium,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: SPACING.small,
    marginBottom: SPACING.large,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: SPACING.medium,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: FONT_SIZES.title,
    fontWeight: 'bold',
    marginTop: SPACING.small,
  },
  statLabel: {
    fontSize: FONT_SIZES.small,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: FONT_SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.medium,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: SPACING.medium,
    marginBottom: SPACING.medium,
    gap: SPACING.medium,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: FONT_SIZES.medium,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  actionDescription: {
    fontSize: FONT_SIZES.small,
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.7,
  },

firestoreLoadingContainer: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: COLORS.background,
  padding: SPACING.large,
},
firestoreLoadingText: {
  fontSize: FONT_SIZES.medium,
  color: COLORS.textSecondary,
  marginTop: SPACING.medium,
  textAlign: 'center',
},
firestoreErrorText: {
  fontSize: FONT_SIZES.medium,
  color: COLORS.error,
  marginTop: SPACING.medium,
  textAlign: 'center',
},

});
