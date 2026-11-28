import crypto from 'crypto';

const configured = process.env.JWT_SECRET;

if (process.env.NODE_ENV === 'production' && !configured) {
  throw new Error('JWT_SECRET must be set in production');
}

// Dev-only fallback: per-process, so tokens expire on restart instead of being signed with a known key.
export const JWT_SECRET = configured || crypto.randomBytes(48).toString('hex');
