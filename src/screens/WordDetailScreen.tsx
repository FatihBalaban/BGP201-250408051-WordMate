
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'WordDetail'>;

export default function WordDetailScreen({ route }: Props) {
  const { word } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{word}</Text>

      <Text style={styles.description}>
        Kelimenin anlamı, telaffuzu ve örnek cümleleri
        burada gösterilecek.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.large,
  },
  title: {
    fontSize: FONT_SIZES.title,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.medium,
  },
  description: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
});
