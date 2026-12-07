
import React, {
  createContext,
  useContext,
  useState,
} from 'react';

import type { ReactNode } from 'react';
import type { SavedWord } from '../types/savedWord';

interface WordContextType {
  words: SavedWord[];
  addWord: (word: SavedWord) => void;
  removeWord: (id: string) => void;
  toggleLearned: (id: string) => void;
  updateMeaning: (id: string, meaning: string) => void;
  isWordSaved: (word: string) => boolean;
}

const WordContext = createContext<WordContextType | undefined>(
  undefined
);

export function WordProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [words, setWords] = useState<SavedWord[]>([]);

  const addWord = (word: SavedWord) => {
    setWords((previousWords) => {
      const exists = previousWords.some(
        (item) =>
          item.word.toLowerCase() === word.word.toLowerCase()
      );

      if (exists) {
        return previousWords;
      }

      return [...previousWords, word];
    });
  };

  const removeWord = (id: string) => {
    setWords((previousWords) =>
      previousWords.filter((item) => item.id !== id)
    );
  };

  const toggleLearned = (id: string) => {
    setWords((previousWords) =>
      previousWords.map((item) =>
        item.id === id
          ? { ...item, learned: !item.learned }
          : item
      )
    );
  };

  const updateMeaning = (id: string, meaning: string) => {
    setWords((previousWords) =>
      previousWords.map((item) =>
        item.id === id
          ? { ...item, meaning }
          : item
      )
    );
  };

  const isWordSaved = (word: string) => {
    return words.some(
      (item) =>
        item.word.toLowerCase() === word.toLowerCase()
    );
  };

  return (
    <WordContext.Provider
      value={{
        words,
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
