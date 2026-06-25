import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: true, credentials: true }));

// Liveness probe used by the frontend to detect the auth server is up.
app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Auth service is running' });
});

// Clears the legacy `sahara_auth` cookie. The primary sign-out path runs
// client-side via Firebase Auth (`signOut(auth)`); this endpoint is a
// best-effort cleanup in case a stale cookie is present.
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('sahara_auth', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  res.json({ ok: true, message: 'Logged out' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Auth server listening on port ${PORT}`);
});
