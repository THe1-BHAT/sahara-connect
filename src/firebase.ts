import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, signInWithRedirect, getRedirectResult } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBrqgYcJb42oVRiypkzt4qMuhi0X_54jlI",
  authDomain: "sahaara-connect.firebaseapp.com",
  projectId: "sahaara-connect",
  storageBucket: "sahaara-connect.firebasestorage.app",
  messagingSenderId: "599800591561",
  appId: "1:599800591561:web:5ed4f5b420028d74a38918"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
export const db = getFirestore(app);
export { signInWithPopup, signOut, signInWithRedirect, getRedirectResult };
