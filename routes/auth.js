const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');
const { Op } = require('sequelize');
const signingSecret = require('../config/jwt');

const { User, RevokedToken } = require('../database/setup');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// POST register a new user
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body || {};

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof email !== 'string' ||
        !email.trim() ||
        typeof password !== 'string'
    ) {
        return res.status(400).json({
            error: 'Name, email and password are required'
        });
    }

    if (
        password.length < 12 ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return res.status(400).json({
            error: 'Password must contain at least 12 characters and no more than 72 bytes'
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
        where: { email: normalizedEmail }
    });

    if (existingUser) {
        return res.status(409).json({
            error: 'Email is already registered'
        });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: 'user'
    });

    res.status(201).json({
        message: 'Registration successful',
        user
    });
});

// POST login
router.post('/login', async (req, res) => {
    const { email, password } = req.body || {};

    if (
        typeof email !== 'string' ||
        typeof password !== 'string'
    ) {
        return res.status(400).json({
            error: 'Email and password are required'
        });
    }

    const user = await User.unscoped().findOne({
        where: {
            email: email.trim().toLowerCase()
        }
    });

    if (
        !user ||
        Buffer.byteLength(password, 'utf8') > 72 ||
        !(await bcrypt.compare(password, user.password))
    ) {
        return res.status(401).json({
            error: 'Invalid email or password'
        });
    }

    const token = jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        signingSecret,
        {
            algorithm: 'HS256',
            expiresIn: process.env.JWT_EXPIRES_IN || '1h',
            jwtid: randomUUID()
        }
    );

    res.status(200).json({
        message: 'Login successful',
        token,
        user
    });
});

// GET authenticated user profile
router.get('/me', requireAuth, async (req, res) => {
    res.status(200).json(req.user);
});

// POST logout and revoke token
router.post('/logout', requireAuth, async (req, res) => {
    await RevokedToken.findOrCreate({
        where: {
            tokenId: req.token.jti
        },
        defaults: {
            expiresAt: new Date(req.token.exp * 1000)
        }
    });

    // Remove expired revoked tokens
    await RevokedToken.destroy({
        where: {
            expiresAt: {
                [Op.lte]: new Date()
            }
        }
    });

    res.status(200).json({
        message: 'Logout successful'
    });
});

module.exports = router;