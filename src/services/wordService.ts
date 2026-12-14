
import {
  collection,
  doc,
  setDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';

import { FirebaseError } from 'firebase/app';

import { db } from './firebase';

import type { SavedWord } from '../types/savedWord';

// Kullanıcıya ait kelime koleksiyonu
const getWordsCollection = (userId: string) => {
  return collection(
    db,
    'users',
    userId,
    'words'
  );
};

// Kullanıcıya ait kelime belgesi
const getWordDocument = (
  userId: string,
  wordId: string
) => {
  return doc(
    db,
    'users',
    userId,
    'words',
    wordId
  );
};

// CREATE - Yeni kelime ekleme
export const addWordToFirestore = async (
  userId: string,
  word: SavedWord
): Promise<void> => {
  const wordRef = getWordDocument(
    userId,
    word.id
  );

  await setDoc(wordRef, {
    id: word.id,
    word: word.word,
    meaning: word.meaning,
    learned: word.learned,
  });
};

// READ - Kelimeleri gerçek zamanlı dinleme
export const subscribeToWords = (
  userId: string,
  onWordsChange: (words: SavedWord[]) => void,
  onError: (error: Error) => void
) => {
  const wordsRef = getWordsCollection(userId);

  return onSnapshot(
    wordsRef,
    (snapshot) => {
      const words: SavedWord[] =
        snapshot.docs.map((document) => {
          const data = document.data();

          return {
            id: document.id,
            word: data.word,
            meaning: data.meaning,
            learned: data.learned,
          };
        });

      words.sort((a, b) =>
        a.word.localeCompare(b.word, 'en')
      );

      onWordsChange(words);
    },
    (error) => {
      onError(error);
    }
  );
};

// UPDATE - Kelimenin anlamını güncelleme
export const updateWordMeaning = async (
  userId: string,
  wordId: string,
  meaning: string
): Promise<void> => {
  const wordRef = getWordDocument(
    userId,
    wordId
  );

  await updateDoc(wordRef, {
    meaning: meaning.trim(),
  });
};

// UPDATE - Öğrenilme durumunu güncelleme
export const updateWordLearned = async (
  userId: string,
  wordId: string,
  learned: boolean
): Promise<void> => {
  const wordRef = getWordDocument(
    userId,
    wordId
  );

  await updateDoc(wordRef, {
    learned,
  });
};

// DELETE - Kelime silme
export const deleteWordFromFirestore = async (
  userId: string,
  wordId: string
): Promise<void> => {
  const wordRef = getWordDocument(
    userId,
    wordId
  );

  await deleteDoc(wordRef);
};

// Firestore hata mesajları
export const getFirestoreErrorMessage = (
  error: unknown
): string => {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'permission-denied':
        return 'Bu işlem için erişim iznin bulunmuyor.';

      case 'unauthenticated':
        return 'Bu işlemi yapmak için giriş yapmalısın.';

      case 'unavailable':
        return 'Veritabanına şu anda ulaşılamıyor. İnternet bağlantını kontrol et.';

      case 'not-found':
        return 'İşlem yapılacak kelime bulunamadı.';

      case 'resource-exhausted':
        return 'Veritabanı kullanım sınırına ulaşıldı.';

      case 'deadline-exceeded':
        return 'İşlem zaman aşımına uğradı. Tekrar dene.';

      case 'invalid-argument':
        return 'Gönderilen kelime bilgileri geçersiz.';

      default:
        return 'Veritabanı işlemi sırasında bir hata oluştu.';
    }
  }

  return 'Beklenmeyen bir hata oluştu.';
};
