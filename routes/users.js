const express = require('express');
const bcrypt = require('bcryptjs');
const { User } = require('../database/setup');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

// Allow users to access their own account or admins to access any account
function requireSelfOrAdmin(req, res, next) {
    if (
        req.user.role !== 'admin' &&
        String(req.user.id) !== req.params.id
    ) {
        return res.status(403).json({
            error: 'You can only access your own account'
        });
    }

    next();
}

// GET all users - admin only
router.get('/', requireRole('admin'), async (req, res) => {
    const users = await User.findAll();

    res.status(200).json(users);
});

// GET user by ID - account owner or admin
router.get('/:id', requireSelfOrAdmin, async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
        return res.status(404).json({
            error: 'User not found'
        });
    }

    res.status(200).json(user);
});

// POST a new user - admin only
router.post('/', requireRole('admin'), async (req, res) => {
    const { name, email, password, role = 'user' } = req.body || {};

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

    if (!['user', 'admin'].includes(role)) {
        return res.status(400).json({
            error: 'Invalid user role'
        });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: hashedPassword,
        role
    });

    res.status(201).json(user);
});

// PUT update a user - account owner or admin
router.put('/:id', requireSelfOrAdmin, async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
        return res.status(404).json({
            error: 'User not found'
        });
    }

    const { name, email, role } = req.body || {};
    const updates = {};

    if (name !== undefined) {
        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                error: 'A valid name is required'
            });
        }

        updates.name = name.trim();
    }

    if (email !== undefined) {
        if (typeof email !== 'string' || !email.trim()) {
            return res.status(400).json({
                error: 'A valid email is required'
            });
        }

        updates.email = email.trim().toLowerCase();
    }

    // Only administrators can change user roles
    if (role !== undefined) {
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                error: 'Only administrators can change user roles'
            });
        }

        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({
                error: 'Invalid user role'
            });
        }

        updates.role = role;
    }

    await user.update(updates);

    res.status(200).json(user);
});

// DELETE a user - admin only
router.delete('/:id', requireRole('admin'), async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
        return res.status(404).json({
            error: 'User not found'
        });
    }

    if (user.id === req.user.id) {
        return res.status(400).json({
            error: 'Administrators cannot delete their own account'
        });
    }

    await user.destroy();

    res.status(200).json({
        message: 'User deleted successfully'
    });
});

module.exports = router;