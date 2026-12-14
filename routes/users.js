const express = require('express');
const { User } = require('../database/setup');

const router = express.Router();

// GET all users
router.get('/', async (req, res) => {
    const users = await User.findAll();
    res.status(200).json(users);
});

// GET user by ID
router.get('/:id', async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
        return res.status(404).json({
            error: 'User not found'
        });
    }

    res.status(200).json(user);
});

// POST a new user
router.post('/', async (req, res) => {
    const { name, email } = req.body;

    const user = await User.create({ name, email });

    res.status(201).json(user);
});

// PUT update a user
router.put('/:id', async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
        return res.status(404).json({
            error: 'User not found'
        });
    }

    const { name, email } = req.body;

    await user.update({ name, email });

    res.status(200).json(user);
});

// DELETE a user
router.delete('/:id', async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (!user) {
        return res.status(404).json({
            error: 'User not found'
        });
    }

    await user.destroy();

    res.status(200).json({
        message: 'User deleted successfully'
    });
});

module.exports = router;