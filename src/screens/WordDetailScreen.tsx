
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  TextInput,
  Alert,
} from 'react-native';

import { useWords } from '../context/WordContext';
import { Ionicons } from '@expo/vector-icons';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import type { DictionaryEntry } from '../types/dictionary';

import { searchWord } from '../services/dictionaryService';
import { getFirestoreErrorMessage } from '../services/wordService';

import {
  COLORS,
  FONT_SIZES,
  SPACING,
} from '../constants/theme';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'WordDetail'
>;

export default function WordDetailScreen({ route }: Props) {
  const { word } = route.params;
  const {
  addWord,
  isWordSaved,
  loading: wordsLoading,
  error: wordsError,
} = useWords();

const [meaning, setMeaning] = useState('');
const [meaningError, setMeaningError] = useState('');

const saved = isWordSaved(word);

  const [entries, setEntries] = useState<DictionaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');


const handleSaveWord = async () => {
  if (saving || saved || wordsLoading || wordsError) {
    return;
  }

  setMeaningError('');
  setSaveError('');

  if (!meaning.trim()) {
    setMeaningError(
      'Kelimenin Türkçe anlamını gir.'
    );
    return;
  }

  if (meaning.trim().length > 1000) {
    setMeaningError(
      'Kelime anlamı en fazla 1000 karakter olabilir.'
    );
    return;
  }

  try {
    setSaving(true);

    await addWord({
      id: word.trim().toLowerCase(),
      word: word.trim().toLowerCase(),
      meaning: meaning.trim(),
      learned: false,
    });

    Alert.alert(
      'Başarılı',
      'Kelime koleksiyonuna kaydedildi.'
    );
  } catch (error) {
    const message = getFirestoreErrorMessage(error);

    setSaveError(
      message === 'Beklenmeyen bir hata oluştu.'
        && error instanceof Error
        ? error.message
        : message
    );
  } finally {
    setSaving(false);
  }
};



  useEffect(() => {
    let active = true;

    const loadWordDetails = async () => {
      setLoading(true);
      setError('');
      setEntries([]);

      try {
        const data = await searchWord(word);

        if (!active) {
          return;
        }

        if (data.length === 0) {
          setError('Kelime bilgileri bulunamadı.');
          return;
        }

        setEntries(data);
      } catch (err) {
        if (!active) {
          return;
        }

        if (err instanceof TypeError) {
          setError('İnternet bağlantını kontrol et.');
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('Beklenmeyen bir hata oluştu.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadWordDetails();

    return () => {
      active = false;
    };
  }, [word, retryCount]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text style={styles.loadingText}>
          Kelime detayları yükleniyor...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="alert-circle-outline"
          size={56}
          color={COLORS.error}
        />

        <Text style={styles.errorText}>
          {error}
        </Text>

        <Pressable
          style={styles.button}
          onPress={() =>
            setRetryCount((previous) => previous + 1)
          }
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>
            Tekrar Dene
          </Text>
        </Pressable>
      </View>
    );
  }

  const phonetic =
    entries.find((entry) => entry.phonetic)?.phonetic ||
    entries
      .flatMap((entry) => entry.phonetics || [])
      .find((item) => item.text)?.text ||
    'Telaffuz bilgisi yok';

  return (
    <ScrollView
  style={styles.container}
  contentContainerStyle={styles.content}
  keyboardShouldPersistTaps="handled"

    >
      <View style={styles.headerCard}>
        <Text style={styles.wordTitle}>
          {entries[0]?.word || word}
        </Text>

        <Text style={styles.phonetic}>
          {phonetic}
        </Text>

        <Text style={styles.headerDescription}>
          İngilizce kelime
        </Text>
      </View>

<View style={styles.saveCard}>
  <Text style={styles.saveTitle}>
    Koleksiyonuma Ekle
  </Text>

  <Text style={styles.saveDescription}>
    {saved
      ? 'Bu kelime zaten koleksiyonunda bulunuyor.'
      : 'Kelimenin Türkçe anlamını veya kişisel notunu yaz.'}
  </Text>

  {!saved && (
    <>
      <TextInput
        style={[
          styles.meaningInput,
          meaningError ? styles.inputError : null,
        ]}
        placeholder="Örn: Elma"
        placeholderTextColor={COLORS.textSecondary}
        value={meaning}
        onChangeText={(text) => {
          setMeaning(text);
          setMeaningError('');
        }}
        multiline
        maxLength={1000}
        editable={!saving}
        accessibilityLabel="Türkçe anlam veya kişisel not"
      />

      {meaningError ? (
        <Text style={styles.meaningError}>
          {meaningError}
        </Text>
      ) : null}
    </>
  )}

  
{wordsError ? (
  <Text style={styles.saveErrorText}>
    {wordsError}
  </Text>
) : null}

{saveError ? (
  <Text style={styles.saveErrorText}>
    {saveError}
  </Text>
) : null}

<Pressable
  style={({ pressed }) => [
    styles.firestoreSaveButton,
    saved && !saving && styles.firestoreSavedButton,
    pressed && styles.firestorePressedButton,
    (saving || wordsLoading || !!wordsError)
      && styles.firestoreDisabledButton,
  ]}
  onPress={handleSaveWord}
  disabled={
    saving ||
    saved ||
    wordsLoading ||
    !!wordsError
  }
  accessibilityRole="button"
  accessibilityState={{
    disabled:
      saving ||
      saved ||
      wordsLoading ||
      !!wordsError,
  }}
>
  {saving || wordsLoading ? (
    <ActivityIndicator
      size="small"
      color={COLORS.surface}
    />
  ) : (
    <Ionicons
      name={
        saved
          ? 'checkmark-circle-outline'
          : 'bookmark-outline'
      }
      size={22}
      color={COLORS.surface}
    />
  )}

  <Text style={styles.firestoreSaveButtonText}>
    {saving
      ? 'Kaydediliyor...'
      : wordsLoading
        ? 'Koleksiyon yükleniyor...'
        : saved
          ? 'Koleksiyonuna Eklendi'
          : 'Kelimelerime Ekle'}
  </Text>
</Pressable>
</View>


      <Text style={styles.sectionTitle}>
        Anlamlar
      </Text>

      {entries.map((entry, entryIndex) =>
        entry.meanings.map((meaning, meaningIndex) => (
          <View
            key={`${entryIndex}-${meaningIndex}`}
            style={styles.meaningCard}
          >
            <Text style={styles.partOfSpeech}>
              {meaning.partOfSpeech}
            </Text>

            {meaning.definitions.map(
              (definition, definitionIndex) => (
                <View
                  key={definitionIndex}
                  style={styles.definitionContainer}
                >
                  <Text style={styles.definitionText}>
                    {definitionIndex + 1}.{' '}
                    {definition.definition}
                  </Text>

                  {definition.example ? (
                    <View style={styles.exampleContainer}>
                      <Text style={styles.exampleLabel}>
                        Örnek cümle
                      </Text>

                      <Text style={styles.exampleText}>
                        {definition.example}
                      </Text>
                    </View>
                  ) : null}
                </View>
              )
            )}
          </View>
        ))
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
  centerContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.large,
  },
  loadingText: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
    marginTop: SPACING.medium,
    textAlign: 'center',
  },
  errorText: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.error,
    textAlign: 'center',
    marginTop: SPACING.medium,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: SPACING.medium,
    borderRadius: 12,
    marginTop: SPACING.large,
    alignItems: 'center',
  },
  buttonText: {
    color: COLORS.surface,
    fontSize: FONT_SIZES.medium,
    fontWeight: 'bold',
  },
  headerCard: {
    backgroundColor: COLORS.primary,
    padding: SPACING.large,
    borderRadius: 20,
    marginBottom: SPACING.large,
  },
  wordTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  phonetic: {
    fontSize: FONT_SIZES.large,
    color: '#E0E7FF',
    marginTop: SPACING.small,
  },
  headerDescription: {
    fontSize: FONT_SIZES.small,
    color: '#E0E7FF',
    marginTop: SPACING.medium,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.medium,
  },
  meaningCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.medium,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.medium,
  },
  partOfSpeech: {
    fontSize: FONT_SIZES.large,
    fontWeight: 'bold',
    fontStyle: 'italic',
    color: COLORS.primary,
    marginBottom: SPACING.small,
  },
  definitionContainer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.medium,
    marginTop: SPACING.small,
    marginBottom: SPACING.small,
  },
  definitionText: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.text,
    lineHeight: 24,
  },
  exampleContainer: {
    backgroundColor: COLORS.background,
    padding: SPACING.medium,
    borderRadius: 10,
    marginTop: SPACING.small,
  },
  exampleLabel: {
    fontSize: FONT_SIZES.small,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
    marginBottom: SPACING.small,
  },
  exampleText: {
    fontSize: FONT_SIZES.medium,
    fontStyle: 'italic',
    color: COLORS.textSecondary,
    lineHeight: 24,
  },

  saveCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: SPACING.medium,
    marginBottom: SPACING.large,
  },
  saveTitle: {
    fontSize: FONT_SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  saveDescription: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
    marginTop: SPACING.small,
    marginBottom: SPACING.medium,
    lineHeight: 22,
  },
  meaningInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: SPACING.medium,
    minHeight: 80,
    fontSize: FONT_SIZES.medium,
    color: COLORS.text,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: COLORS.error,
  },
  meaningError: {
    color: COLORS.error,
    fontSize: FONT_SIZES.small,
    marginTop: SPACING.small,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    padding: SPACING.medium,
    borderRadius: 12,
    marginTop: SPACING.medium,
    gap: SPACING.small,
  },
  savedButton: {
    backgroundColor: COLORS.success,
  },
  saveButtonText: {
    color: COLORS.surface,
    fontSize: FONT_SIZES.medium,
    fontWeight: 'bold',
  },

firestoreSaveButton: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: COLORS.primary,
  borderRadius: 12,
  padding: SPACING.medium,
  marginTop: SPACING.medium,
  gap: SPACING.small,
},
firestoreSavedButton: {
  backgroundColor: COLORS.success,
},
firestorePressedButton: {
  opacity: 0.8,
},
firestoreDisabledButton: {
  opacity: 0.6,
},
firestoreSaveButtonText: {
  color: COLORS.surface,
  fontSize: FONT_SIZES.medium,
  fontWeight: 'bold',
},
saveErrorText: {
  color: COLORS.error,
  fontSize: FONT_SIZES.small,
  backgroundColor: '#FEE2E2',
  padding: SPACING.small,
  borderRadius: 8,
  marginTop: SPACING.small,
},
});
