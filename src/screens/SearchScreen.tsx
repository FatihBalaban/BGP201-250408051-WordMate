
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  ScrollView,
  Keyboard,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type {
  TabParamList,
  RootStackParamList,
} from '../navigation/types';

import type { DictionaryEntry } from '../types/dictionary';

import { searchWord } from '../services/dictionaryService';

import {
  COLORS,
  FONT_SIZES,
  SPACING,
} from '../constants/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Search'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function SearchScreen({ navigation }: Props) {
  const [word, setWord] = useState('');
  const [result, setResult] = useState<DictionaryEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (loading) {
      return;
    }

    setError('');
    setResult(null);

    if (!word.trim()) {
      setError('Lütfen bir kelime gir.');
      return;
    }

    Keyboard.dismiss();
    setLoading(true);

    try {
      const data = await searchWord(word);

      if (data.length === 0) {
        setError('Kelime bulunamadı.');
        return;
      }

      setResult(data[0]);
    } catch (err) {
      if (err instanceof TypeError) {
        setError('İnternet bağlantını kontrol et.');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Beklenmeyen bir hata oluştu.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>
        Yeni Kelimeler Keşfet
      </Text>

      <Text style={styles.description}>
        Öğrenmek istediğin İngilizce kelimeyi yaz.
      </Text>

      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={24}
          color={COLORS.textSecondary}
        />

        <TextInput
          style={styles.input}
          placeholder="Örn: apple"
          placeholderTextColor={COLORS.textSecondary}
          value={word}
          onChangeText={(text) => {
            setWord(text);
            setError('');
          }}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={handleSearch}
          editable={!loading}
          accessibilityLabel="İngilizce kelime"
        />
      </View>

      <Pressable
        style={[
          styles.button,
          loading && styles.disabledButton,
        ]}
        onPress={handleSearch}
        disabled={loading}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>
          {loading ? 'Aranıyor...' : 'Kelime Ara'}
        </Text>
      </Pressable>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
          />

          <Text style={styles.loadingText}>
            Kelime bilgileri getiriliyor...
          </Text>
        </View>
      )}

      {error ? (
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={24}
            color={COLORS.error}
          />

          <Text style={styles.errorText}>
            {error}
          </Text>
        </View>
      ) : null}

      {result && (
        <Pressable
          style={styles.resultCard}
          onPress={() =>
            navigation.navigate('WordDetail', {
              word: result.word,
            })
          }
          accessibilityRole="button"
        >
          <Text style={styles.wordTitle}>
            {result.word}
          </Text>

          <Text style={styles.phonetic}>
            {result.phonetic ||
              result.phonetics?.find((item) => item.text)?.text ||
              'Telaffuz bilgisi yok'}
          </Text>

          <Text style={styles.partOfSpeech}>
            {result.meanings[0]?.partOfSpeech}
          </Text>

          <Text style={styles.definition}>
            {result.meanings[0]?.definitions[0]?.definition ||
              'Tanım bulunamadı.'}
          </Text>

          <View style={styles.detailLink}>
            <Text style={styles.detailText}>
              Kelime Detayını Gör
            </Text>

            <Ionicons
              name="chevron-forward"
              size={20}
              color={COLORS.primary}
            />
          </View>
        </Pressable>
      )}

      {!loading && !error && !result && (
        <View style={styles.emptyContainer}>
          <Ionicons
            name="book-outline"
            size={56}
            color={COLORS.secondary}
          />

          <Text style={styles.emptyText}>
            Yeni bir kelime aramaya başla.
          </Text>
        </View>
      )}
    </ScrollView>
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
  title: {
    fontSize: FONT_SIZES.title,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.small,
  },
  description: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
    marginBottom: SPACING.large,
    lineHeight: 24,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: SPACING.medium,
  },
  input: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: SPACING.small,
    fontSize: FONT_SIZES.medium,
    color: COLORS.text,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: SPACING.medium,
    alignItems: 'center',
    marginTop: SPACING.medium,
  },
  buttonText: {
    color: COLORS.surface,
    fontSize: FONT_SIZES.medium,
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.6,
  },
  loadingContainer: {
    alignItems: 'center',
    marginTop: SPACING.large,
    padding: SPACING.large,
  },
  loadingText: {
    color: COLORS.textSecondary,
    marginTop: SPACING.medium,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: SPACING.medium,
    borderRadius: 12,
    marginTop: SPACING.large,
    gap: SPACING.small,
  },
  errorText: {
    flex: 1,
    color: COLORS.error,
    fontSize: FONT_SIZES.medium,
  },
  resultCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.large,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: SPACING.large,
  },
  wordTitle: {
    fontSize: FONT_SIZES.title,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  phonetic: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
    marginTop: SPACING.small,
  },
  partOfSpeech: {
    color: COLORS.primary,
    fontStyle: 'italic',
    marginTop: SPACING.medium,
  },
  definition: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.text,
    lineHeight: 24,
    marginTop: SPACING.small,
  },
  detailLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.large,
  },
  detailText: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: FONT_SIZES.medium,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: SPACING.large,
    padding: SPACING.large,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.medium,
    textAlign: 'center',
    marginTop: SPACING.medium,
  },
});
