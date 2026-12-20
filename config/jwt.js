const crypto = require('crypto');
require('dotenv').config();

const baseSecret = process.env.JWT_SECRET;

if (!baseSecret || baseSecret.length < 32) {
    throw new Error('A secure JWT_SECRET is required');
}

// In production, invalidate previous sessions on server restart.
// This prevents old tokens from accessing reassigned SQLite user IDs.
const signingSecret = process.env.NODE_ENV === 'production'
    ? crypto.createHmac('sha256', baseSecret)
        .update(crypto.randomBytes(32))
        .digest('hex')
    : baseSecret;

module.exports = signingSecret;