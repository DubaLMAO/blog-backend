const jwt = require('jsonwebtoken');

function parseExpiresInToSeconds(expiresIn) {
  // Soporta formatos tipo "1h", "30m", "7d" o segundos numéricos.
  if (!isNaN(expiresIn)) return Number(expiresIn);
  const match = /^(\d+)([smhd])$/.exec(expiresIn);
  if (!match) return 3600;
  const value = Number(match[1]);
  const unit = match[2];
  const multipliers = { s: 1, m: 60, h: 3600, d: 86400 };
  return value * multipliers[unit];
}

function signAccessToken(payload) {
  const expiresIn = process.env.JWT_EXPIRES_IN || '1h';
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
  return {
    access_token: token,
    token_type: 'Bearer',
    expiration: parseExpiresInToSeconds(expiresIn),
  };
}

module.exports = { signAccessToken };
