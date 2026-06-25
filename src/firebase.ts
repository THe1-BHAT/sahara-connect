/// <reference types="vite/client" />
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, signInWithRedirect, getRedirectResult } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const getAuthDomain = (): string => {
  const envDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
  if (!envDomain) {
    throw new Error(
      'Missing VITE_FIREBASE_AUTH_DOMAIN. Copy .env.example to .env and fill in your Firebase project values.'
    );
  }
  return envDomain;
};

const requiredEnv = (key: string): string => {
  const value = import.meta.env[key as keyof ImportMeta['env']];
  if (!value) {
    throw new Error(
      `Missing ${key}. Copy .env.example to .env and fill in your Firebase project values.`
    );
  }
  return value;
};

const firebaseConfig = {
  apiKey: requiredEnv('VITE_FIREBASE_API_KEY'),
  authDomain: getAuthDomain(),
  projectId: requiredEnv('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: requiredEnv('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: requiredEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: requiredEnv('VITE_FIREBASE_APP_ID'),
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
export const db = getFirestore(app);
export { signInWithPopup, signOut, signInWithRedirect, getRedirectResult };
