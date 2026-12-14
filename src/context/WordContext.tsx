
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import type { ReactNode } from 'react';

import type { SavedWord } from '../types/savedWord';

import { useAuth } from './AuthContext';

import {
  addWordToFirestore,
  subscribeToWords,
  updateWordMeaning,
  updateWordLearned,
  deleteWordFromFirestore,
  getFirestoreErrorMessage,
} from '../services/wordService';

interface WordContextType {
  words: SavedWord[];
  loading: boolean;
  error: string;
  addWord: (word: SavedWord) => Promise<void>;
  removeWord: (id: string) => Promise<void>;
  toggleLearned: (id: string) => Promise<void>;
  updateMeaning: (
    id: string,
    meaning: string
  ) => Promise<void>;
  isWordSaved: (word: string) => boolean;
}

const WordContext = createContext<
  WordContextType | undefined
>(undefined);

export function WordProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();

  const userId = user?.uid;

  const [words, setWords] = useState<SavedWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Kullanıcının kelimelerini Firestore'dan dinle
  useEffect(() => {
    setWords([]);
    setError('');

    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribe = subscribeToWords(
      userId,
      (updatedWords) => {
        setWords(updatedWords);
        setError('');
        setLoading(false);
      },
      (firestoreError) => {
        setError(
          getFirestoreErrorMessage(firestoreError)
        );
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [userId]);

  // Kullanıcının oturumunu kontrol et
  const requireUser = (): string => {
    if (!userId) {
      throw new Error(
        'Bu işlemi yapmak için giriş yapmalısın.'
      );
    }

    return userId;
  };

  // CREATE - Kelime ekleme
  const addWord = async (
    word: SavedWord
  ): Promise<void> => {
    const uid = requireUser();

    if (loading || error) {
      throw new Error(
        'Kelime koleksiyonu henüz hazır değil.'
      );
    }

    const normalizedWord =
      word.word.trim().toLowerCase();

    const meaning = word.meaning.trim();

    if (
      !normalizedWord ||
      normalizedWord.length > 100 ||
      normalizedWord.includes('/') ||
      normalizedWord === '.' ||
      normalizedWord === '..'
    ) {
      throw new Error(
        'Geçerli bir kelime gir.'
      );
    }

    if (!meaning || meaning.length > 1000) {
      throw new Error(
        'Kelime anlamı 1-1000 karakter arasında olmalıdır.'
      );
    }

    const exists = words.some(
      (item) =>
        item.word.toLowerCase() === normalizedWord
    );

    if (exists) {
      throw new Error(
        'Bu kelime zaten koleksiyonunda bulunuyor.'
      );
    }

    await addWordToFirestore(uid, {
      id: normalizedWord,
      word: normalizedWord,
      meaning,
      learned: word.learned,
    });
  };

  // DELETE - Kelime silme
  const removeWord = async (
    id: string
  ): Promise<void> => {
    const uid = requireUser();

    await deleteWordFromFirestore(uid, id);
  };

  // UPDATE - Öğrenilme durumunu değiştirme
  const toggleLearned = async (
    id: string
  ): Promise<void> => {
    const uid = requireUser();

    const selectedWord = words.find(
      (item) => item.id === id
    );

    if (!selectedWord) {
      throw new Error('Kelime bulunamadı.');
    }

    await updateWordLearned(
      uid,
      id,
      !selectedWord.learned
    );
  };

  // UPDATE - Kelimenin anlamını düzenleme
  const updateMeaning = async (
    id: string,
    meaning: string
  ): Promise<void> => {
    const uid = requireUser();

    const normalizedMeaning = meaning.trim();

    if (
      !normalizedMeaning ||
      normalizedMeaning.length > 1000
    ) {
      throw new Error(
        'Kelime anlamı 1-1000 karakter arasında olmalıdır.'
      );
    }

    await updateWordMeaning(
      uid,
      id,
      normalizedMeaning
    );
  };

  // Kelime daha önce kaydedilmiş mi?
  const isWordSaved = (
    word: string
  ): boolean => {
    return words.some(
      (item) =>
        item.word.toLowerCase() ===
        word.trim().toLowerCase()
    );
  };

  return (
    <WordContext.Provider
      value={{
        words,
        loading,
        error,
        addWord,
        removeWord,
        toggleLearned,
        updateMeaning,
        isWordSaved,
      }}
    >
      {children}
    </WordContext.Provider>
  );
}

export function useWords() {
  const context = useContext(WordContext);

  if (!context) {
    throw new Error(
      'useWords, WordProvider içerisinde kullanılmalıdır.'
    );
  }

  return context;
}
