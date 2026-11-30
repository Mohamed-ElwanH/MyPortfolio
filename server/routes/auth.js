const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const router = express.Router();
const { requireAuth } = require('../middleware/auth.js');
const { sendError } = require('../utils/errors.js');

// Simple in-memory rate limit: 5 failed attempts per 15 minutes per IP.
const MAX_FAILED_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const failedLogins = new Map(); // ip -> { count, windowStart }

function isRateLimited(ip) {
  const entry = failedLogins.get(ip);
  if (!entry) return false;
  if (Date.now() - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    failedLogins.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailedLogin(ip) {
  const now = Date.now();
  const entry = failedLogins.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    failedLogins.set(ip, { count: 1, windowStart: now });
  } else {
    entry.count += 1;
  }
}

// Constant-time string comparison; on length mismatch a dummy comparison is
// still performed so the response timing does not reveal the length.
function safeEqual(a, b) {
  const aBuf = Buffer.from(String(a));
  const bBuf = Buffer.from(String(b));
  if (aBuf.length !== bBuf.length) {
    crypto.timingSafeEqual(aBuf, aBuf);
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

// ADMIN_PASSWORD_HASH format: "<salt hex>:<scrypt hash hex>" (scripts/hash-password.js).
// scrypt uses Node defaults (N=16384, r=8, p=1); key length comes from the stored hash.
function verifyPassword(password, stored) {
  const [saltHex, hashHex] = String(stored).split(':');
  if (!saltHex || !hashHex) return false;
  const salt = Buffer.from(saltHex, 'hex');
  const expected = Buffer.from(hashHex, 'hex');
  if (expected.length === 0) return false;
  const actual = crypto.scryptSync(password, salt, expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

router.post('/login', (req, res) => {
  try {
    const ip = req.ip;
    if (isRateLimited(ip)) {
      return res.status(429).json({ error: 'Too many failed login attempts. Try again later.' });
    }
    const { username, password } = req.body || {};
    const expectedUsername = process.env.ADMIN_USERNAME || '';
    const expectedHash = process.env.ADMIN_PASSWORD_HASH || '';
    const usernameOk = expectedUsername !== '' &&
      typeof username === 'string' &&
      safeEqual(username, expectedUsername);
    const passwordOk = expectedHash !== '' &&
      typeof password === 'string' &&
      verifyPassword(password, expectedHash);
    if (!usernameOk || !passwordOk) {
      recordFailedLogin(ip);
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    failedLogins.delete(ip);
    const expiresIn = process.env.JWT_EXPIRES_IN || '1h';
    const token = jwt.sign({ username }, process.env.JWT_SECRET, { expiresIn, algorithm: 'HS256' });
    return res.status(200).json({ token, expiresIn });
  } catch (err) {
    sendError(res, err);
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.status(200).json({ username: req.admin.username });
});

module.exports = router;
