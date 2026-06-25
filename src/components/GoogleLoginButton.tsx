import React, { useState } from 'react';
import { GoogleIcon } from './icons/GoogleIcon';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup } from 'firebase/auth';

interface GoogleLoginButtonProps {
  role: 'donor' | 'admin';
  buttonText: string;
  onAuthenticated?: (user: { id: string; email: string; name: string; picture?: string; role: 'donor' | 'admin' }) => void;
}

export default function GoogleLoginButton({ role, buttonText, onAuthenticated }: GoogleLoginButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      onAuthenticated?.({
        id: user.uid,
        email: user.email || '',
        name: user.displayName || user.email || 'Google User',
        picture: user.photoURL || '',
        role,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-400 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
      >
        <GoogleIcon className="h-4 w-4" />
        <span>{loading ? 'Signing in…' : buttonText}</span>
      </button>
      {error && <p className="text-sm text-rose-600">{error}</p>}
    </div>
  );
}
