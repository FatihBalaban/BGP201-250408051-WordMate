
import type { DictionaryEntry } from '../types/dictionary';

const BASE_URL =
  'https://api.dictionaryapi.dev/api/v2/entries/en';

export const searchWord = async (
  word: string
): Promise<DictionaryEntry[]> => {
  const response = await fetch(
    `${BASE_URL}/${encodeURIComponent(word.trim().toLowerCase())}`
  );

  if (response.status === 404) {
    throw new Error('Aradığın kelime bulunamadı.');
  }

  if (!response.ok) {
    throw new Error('API bağlantısında bir hata oluştu.');
  }

  const data: DictionaryEntry[] = await response.json();

  return data;
};

