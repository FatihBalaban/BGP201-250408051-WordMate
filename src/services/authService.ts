
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';

import { FirebaseError } from 'firebase/app';

import { auth } from './firebase';

// Hesap oluşturma
export const registerUser = async (
  fullName: string,
  email: string,
  password: string
) => {
  const userCredential =
    await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

  await updateProfile(userCredential.user, {
    displayName: fullName.trim(),
  });

  return userCredential.user;
};

// Giriş yapma
export const loginUser = async (
  email: string,
  password: string
) => {
  const userCredential =
    await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

  return userCredential.user;
};

// Çıkış yapma
export const logoutUser = async () => {
  await signOut(auth);
};

// Firebase hata mesajlarını Türkçeye çevirme
export const getAuthErrorMessage = (
  error: unknown
): string => {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/email-already-in-use':
        return 'Bu e-posta adresi zaten kullanılıyor.';

      case 'auth/invalid-email':
        return 'Geçersiz e-posta adresi.';

      case 'auth/weak-password':
        return 'Şifren yeterince güçlü değil.';

      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'E-posta veya şifre hatalı.';

      case 'auth/user-disabled':
        return 'Bu kullanıcı hesabı devre dışı bırakılmış.';

      case 'auth/too-many-requests':
        return 'Çok fazla deneme yaptın. Daha sonra tekrar dene.';

      case 'auth/network-request-failed':
        return 'İnternet bağlantını kontrol et.';

      case 'auth/operation-not-allowed':
        return 'Bu giriş yöntemi etkinleştirilmemiş.';

      default:
        return 'Kimlik doğrulama sırasında bir hata oluştu.';
    }
  }

  return 'Beklenmeyen bir hata oluştu.';
};
