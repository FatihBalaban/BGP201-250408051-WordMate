
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { TabParamList } from '../navigation/types';

import {
  COLORS,
  FONT_SIZES,
  SPACING,
} from '../constants/theme';

type Props = BottomTabScreenProps<TabParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  return (
    <SafeAreaView
      style={styles.container}
      edges={['left', 'right']}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.greeting}>
          WordMate'e Hoş Geldin! 👋
        </Text>

        <Text style={styles.description}>
          İngilizce kelimeler öğrenmeye hazır mısın?
        </Text>

        <Pressable
          style={({ pressed }) => [
            styles.card,
            pressed && styles.pressed,
          ]}
          onPress={() => navigation.navigate('Search')}
          accessibilityRole="button"
        >
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>
              📚 Kelime Öğren
            </Text>

            <Text style={styles.cardDescription}>
              Yeni İngilizce kelimeler keşfet ve
              kendi kelime listeni oluştur.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={24}
            color={COLORS.primary}
          />
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.card,
            pressed && styles.pressed,
          ]}
          onPress={() => navigation.navigate('SavedWords')}
          accessibilityRole="button"
        >
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>
              ⭐ Kelimelerim
            </Text>

            <Text style={styles.cardDescription}>
              Kaydettiğin kelimeleri burada
              görüntüleyebilirsin.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={24}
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
    padding: SPACING.large,
  },
  greeting: {
    fontSize: FONT_SIZES.title,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.medium,
  },
  description: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
    marginBottom: SPACING.large,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.large,
    borderRadius: 16,
    marginBottom: SPACING.medium,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardContent: {
    flex: 1,
    marginRight: SPACING.small,
  },
  cardTitle: {
    fontSize: FONT_SIZES.large,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.small,
  },
  cardDescription: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  pressed: {
    opacity: 0.7,
  },
});
