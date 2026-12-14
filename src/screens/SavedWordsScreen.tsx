
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type {
  TabParamList,
  RootStackParamList,
} from '../navigation/types';

import type { SavedWord } from '../types/savedWord';

import { useWords } from '../context/WordContext';
import { getFirestoreErrorMessage } from '../services/wordService';

import {
  COLORS,
  FONT_SIZES,
  SPACING,
} from '../constants/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'SavedWords'>,
  NativeStackScreenProps<RootStackParamList>
>;

type FilterType = 'all' | 'learned' | 'pending';

const FILTERS: { label: string; value: FilterType }[] = [
  { label: 'Tümü', value: 'all' },
  { label: 'Öğrenilen', value: 'learned' },
  { label: 'Öğrenilecek', value: 'pending' },
];

export default function SavedWordsScreen({ navigation }: Props) {
const {
  words,
  toggleLearned,
  removeWord,
  updateMeaning,
  loading,
  error,
} = useWords();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [editingWord, setEditingWord] =
  useState<SavedWord | null>(null);

const [editedMeaning, setEditedMeaning] = useState('');
const [editError, setEditError] = useState('');
const [processingId, setProcessingId] = useState<string | null>(null);
const [updating, setUpdating] = useState(false);
const [operationError, setOperationError] = useState('');

  const learnedCount = words.filter(
    (item) => item.learned
  ).length;

  const filteredWords = words.filter((item) => {
    const query = search.trim();

    const matchesSearch =
      item.word.toLowerCase().includes(query.toLowerCase()) ||
      item.meaning
        .toLocaleLowerCase('tr')
        .includes(query.toLocaleLowerCase('tr'));

    const matchesFilter =
      filter === 'all' ||
      (filter === 'learned' && item.learned) ||
      (filter === 'pending' && !item.learned);

    return matchesSearch && matchesFilter;
  });



const handleDelete = (item: SavedWord) => {
  if (processingId || updating || loading || error) {
    return;
  }

  Alert.alert(
    'Kelimeyi Sil',
    `"${item.word}" kelimesini silmek istediğine emin misin?`,
    [
      {
        text: 'İptal',
        style: 'cancel',
      },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          try {
            setProcessingId(item.id);
            setOperationError('');

            await removeWord(item.id);

            Alert.alert(
              'Başarılı',
              'Kelime koleksiyonundan silindi.'
            );
          } catch (error) {
            setOperationError(
              getFirestoreErrorMessage(error)
            );
          } finally {
            setProcessingId(null);
          }
        },
      },
    ]
  );
};


const handleToggleLearned = async (
  id: string
) => {
  if (processingId || updating || loading || error) {
    return;
  }

  try {
    setProcessingId(id);
    setOperationError('');

    await toggleLearned(id);
  } catch (error) {
    setOperationError(
      getFirestoreErrorMessage(error)
    );
  } finally {
    setProcessingId(null);
  }
};


const handleEdit = (item: SavedWord) => {
  setEditingWord(item);
  setEditedMeaning(item.meaning);
  setEditError('');
};


const handleUpdate = async () => {
  if (!editingWord || updating || processingId || loading || error) {
    return;
  }

  setEditError('');

  if (!editedMeaning.trim()) {
    setEditError(
      'Kelimenin Türkçe anlamını gir.'
    );
    return;
  }

  if (editedMeaning.trim().length > 1000) {
    setEditError(
      'Kelime anlamı en fazla 1000 karakter olabilir.'
    );
    return;
  }

  try {
    setUpdating(true);
    setOperationError('');

    await updateMeaning(
      editingWord.id,
      editedMeaning.trim()
    );

    setEditingWord(null);
    setEditedMeaning('');
    setEditError('');

    Alert.alert(
      'Başarılı',
      'Kelime başarıyla güncellendi.'
    );
  } catch (error) {
    setEditError(
      getFirestoreErrorMessage(error)
    );
  } finally {
    setUpdating(false);
  }
};


  
const renderWord = ({ item }: { item: SavedWord }) => (
  <View style={styles.wordCard}>
    <View style={styles.wordRow}>
      <Pressable
        style={styles.wordInfo}
        onPress={() =>
          navigation.navigate('WordDetail', {
            word: item.word,
          })
        }
        accessibilityRole="button"
      >
        <Text style={styles.wordTitle}>
          {item.word}
        </Text>

        <Text style={styles.meaning}>
          {item.meaning}
        </Text>

        <Text
          style={[
            styles.statusText,
            {
              color: item.learned
                ? COLORS.success
                : COLORS.textSecondary,
            },
          ]}
        >
          {item.learned ? 'Öğrenildi' : 'Öğrenilecek'}
        </Text>
      </Pressable>

      <Pressable
        style={styles.learnedButton}
        onPress={() => handleToggleLearned(item.id)}
        disabled={!!processingId || updating || loading || !!error}
        accessibilityRole="button"
        accessibilityLabel={
          item.learned
            ? 'Öğrenilecek olarak işaretle'
            : 'Öğrenildi olarak işaretle'
        }
      >
        {processingId === item.id ? (
  <ActivityIndicator
    size="small"
    color={COLORS.primary}
  />
) : (
  <Ionicons
    name={
      item.learned
        ? 'checkmark-circle'
        : 'ellipse-outline'
    }
    size={28}
    color={
      item.learned
        ? COLORS.success
        : COLORS.textSecondary
    }
  />
)}
      </Pressable>

      <Pressable
        onPress={() =>
          navigation.navigate('WordDetail', {
            word: item.word,
          })
        }
        accessibilityRole="button"
        accessibilityLabel={`${item.word} detayını aç`}
      >
        <Ionicons
          name="chevron-forward"
          size={22}
          color={COLORS.primary}
        />
      </Pressable>
    </View>

    <View style={styles.actionContainer}>
      <Pressable
        style={styles.editButton}
        onPress={() => handleEdit(item)}
        disabled={!!processingId || updating || loading || !!error}
        accessibilityRole="button"
      >
        <Ionicons
          name="pencil-outline"
          size={18}
          color={COLORS.primary}
        />

        <Text style={styles.editButtonText}>
          Düzenle
        </Text>
      </Pressable>

      <Pressable
        style={styles.deleteButton}
        onPress={() => handleDelete(item)}
        disabled={!!processingId || updating || loading || !!error}
        accessibilityRole="button"
      >
        <Ionicons
          name="trash-outline"
          size={18}
          color={COLORS.error}
        />

        <Text style={styles.deleteButtonText}>
          Sil
        </Text>
      </Pressable>
    </View>
  </View>
);


if (loading) {
  return (
    <View style={styles.firestoreLoadingContainer}>
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
      />

      <Text style={styles.firestoreLoadingText}>
        Kelimelerin yükleniyor...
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
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          Kelime Koleksiyonum
        </Text>

        <Text style={styles.description}>
          Kaydettiğin kelimeleri tekrar et.
        </Text>

        <View style={styles.statsContainer}>
          <View style={styles.totalCard}>
            <Text style={styles.totalNumber}>
              {words.length}
            </Text>

            <Text style={styles.totalLabel}>
              Toplam kelime
            </Text>
          </View>

          <View style={styles.learnedCard}>
            <Text style={styles.learnedNumber}>
              {learnedCount}
            </Text>

            <Text style={styles.learnedLabel}>
              Öğrenilen
            </Text>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons
            name="search-outline"
            size={22}
            color={COLORS.textSecondary}
          />

          <TextInput
            style={styles.input}
            placeholder="Kelimelerimde ara..."
            placeholderTextColor={COLORS.textSecondary}
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Kayıtlı kelimelerde ara"
          />

          {search.length > 0 && (
            <Pressable
              onPress={() => setSearch('')}
              accessibilityRole="button"
              accessibilityLabel="Aramayı temizle"
            >
              <Ionicons
                name="close-circle"
                size={22}
                color={COLORS.textSecondary}
              />
            </Pressable>
          )}
        </View>

        <View style={styles.filterContainer}>
          {FILTERS.map((item) => (
            <Pressable
              key={item.value}
              style={[
                styles.filterButton,
                filter === item.value &&
                  styles.activeFilterButton,
              ]}
              onPress={() => setFilter(item.value)}
              accessibilityRole="button"
              accessibilityState={{
                selected: filter === item.value,
              }}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === item.value &&
                    styles.activeFilterText,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.resultCount}>
          {filteredWords.length} kelime bulundu
        </Text>
      </View>
      {operationError ? (
  <View style={styles.firestoreErrorContainer}>
    <Ionicons
      name="alert-circle-outline"
      size={22}
      color={COLORS.error}
    />

    <Text style={styles.firestoreOperationError}>
      {operationError}
    </Text>
  </View>
) : null}

      <FlatList
        data={filteredWords}
        renderItem={renderWord}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="search-outline"
              size={56}
              color={COLORS.secondary}
            />

            <Text style={styles.emptyTitle}>
              Kelime bulunamadı.
            </Text>

            <Text style={styles.emptyDescription}>
              Farklı bir kelime veya filtre dene.
            </Text>

            <Pressable
              style={styles.resetButton}
              onPress={() => {
                setSearch('');
                setFilter('all');
              }}
            >
              <Text style={styles.resetButtonText}>
                Filtreleri Temizle
              </Text>
            </Pressable>
          </View>
        }
      />

<Modal
  visible={editingWord !== null}
  transparent
  animationType="fade"
  onRequestClose={() => {
    if (!updating) {
    setEditingWord(null);
  }
}}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalCard}>
      <Text style={styles.modalTitle}>
        Kelimeyi Düzenle
      </Text>

      <Text style={styles.modalDescription}>
        {editingWord?.word}
      </Text>

      <TextInput
        style={[
          styles.modalInput,
          editError ? styles.modalInputError : null,
        ]}
        value={editedMeaning}
        maxLength={1000}
        editable={!updating}
        onChangeText={(text) => {
          setEditedMeaning(text);
          setEditError('');
        }}
        placeholder="Türkçe anlam veya kişisel not"
        placeholderTextColor={COLORS.textSecondary}
        multiline
        accessibilityLabel="Türkçe anlamı düzenle"
      />

      {editError ? (
        <Text style={styles.modalError}>
          {editError}
        </Text>
      ) : null}

      <View style={styles.modalActions}>
        <Pressable
          style={styles.cancelButton}
          onPress={() => setEditingWord(null)}
          disabled={updating}
        >
          <Text style={styles.cancelButtonText}>
            İptal
          </Text>
        </Pressable>

        <Pressable
          style={styles.updateButton}
          onPress={handleUpdate}
          disabled={updating || !!processingId || loading || !!error}
        >
          <Text style={styles.updateButtonText}>
            {updating ? 'Kaydediliyor...' : 'Kaydet'}
          </Text>
        </Pressable>
      </View>
    </View>
  </View>
</Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: SPACING.medium,
    paddingTop: SPACING.large,
  },
  title: {
    fontSize: FONT_SIZES.title,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  description: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
    marginTop: SPACING.small,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: SPACING.small,
    marginVertical: SPACING.medium,
  },
  totalCard: {
    flex: 1,
    backgroundColor: '#EEF2FF',
    padding: SPACING.medium,
    borderRadius: 12,
  },
  learnedCard: {
    flex: 1,
    backgroundColor: '#DCFCE7',
    padding: SPACING.medium,
    borderRadius: 12,
  },
  totalNumber: {
    fontSize: FONT_SIZES.title,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  totalLabel: {
    color: COLORS.primary,
    marginTop: 4,
  },
  learnedNumber: {
    fontSize: FONT_SIZES.title,
    fontWeight: 'bold',
    color: COLORS.success,
  },
  learnedLabel: {
    color: COLORS.success,
    marginTop: 4,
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
    minHeight: 50,
    paddingHorizontal: SPACING.small,
    fontSize: FONT_SIZES.medium,
    color: COLORS.text,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 6,
    marginTop: SPACING.medium,
  },
  filterButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  activeFilterButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: FONT_SIZES.small,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  activeFilterText: {
    color: COLORS.surface,
  },
  resultCount: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.small,
    marginVertical: SPACING.medium,
  },
  listContent: {
    paddingHorizontal: SPACING.medium,
    paddingBottom: SPACING.large,
    flexGrow: 1,
  },
 wordCard: {
  backgroundColor: COLORS.surface,
  borderWidth: 1,
  borderColor: COLORS.border,
  borderRadius: 14,
  padding: SPACING.medium,
  marginBottom: SPACING.small,
},
  wordInfo: {
    flex: 1,
  },
  wordTitle: {
    fontSize: FONT_SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  meaning: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  statusText: {
    fontSize: FONT_SIZES.small,
    fontWeight: '600',
    marginTop: SPACING.small,
  },
  learnedButton: {
    padding: SPACING.small,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.large,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.medium,
  },
  emptyDescription: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.small,
  },
  resetButton: {
    backgroundColor: COLORS.primary,
    padding: SPACING.medium,
    borderRadius: 10,
    marginTop: SPACING.medium,
  },
  resetButtonText: {
    color: COLORS.surface,
    fontWeight: 'bold',
  },

  wordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.small,
  },
  actionContainer: {
    flexDirection: 'row',
    gap: SPACING.small,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.small,
    marginTop: SPACING.medium,
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
    padding: SPACING.small,
    borderRadius: 8,
    gap: 6,
  },
  editButtonText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    padding: SPACING.small,
    borderRadius: 8,
    gap: 6,
  },
  deleteButtonText: {
    color: COLORS.error,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: SPACING.large,
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: SPACING.large,
  },
  modalTitle: {
    fontSize: FONT_SIZES.large,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  modalDescription: {
    fontSize: FONT_SIZES.medium,
    color: COLORS.primary,
    fontWeight: '600',
    marginTop: SPACING.small,
    marginBottom: SPACING.medium,
  },
  modalInput: {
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
  modalInputError: {
    borderColor: COLORS.error,
  },
  modalError: {
    color: COLORS.error,
    fontSize: FONT_SIZES.small,
    marginTop: SPACING.small,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.small,
    marginTop: SPACING.large,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.medium,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: COLORS.textSecondary,
    fontWeight: 'bold',
  },
  updateButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    padding: SPACING.medium,
    borderRadius: 10,
    alignItems: 'center',
  },
  updateButtonText: {
    color: COLORS.surface,
    fontWeight: 'bold',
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
firestoreErrorContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#FEE2E2',
  borderRadius: 12,
  padding: SPACING.medium,
  marginBottom: SPACING.medium,
  gap: SPACING.small,
},
firestoreOperationError: {
  flex: 1,
  color: COLORS.error,
  fontSize: FONT_SIZES.small,
},

});
