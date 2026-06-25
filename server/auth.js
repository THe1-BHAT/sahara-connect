import jwt from 'jsonwebtoken';

// Refuse to start without a real JWT secret. A forgeable fallback
// would let anyone mint admin sessions for any user in production.
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error(
    'JWT_SECRET is not set. Add a strong random string to your .env file before starting the auth server.'
  );
}

export function createSessionToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifySessionToken(token) {
  return jwt.verify(token, JWT_SECRET);
}
