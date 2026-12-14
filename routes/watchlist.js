const express = require('express');
const {
    Watchlist,
    User,
    Movie,
    StreamingService
} = require('../database/setup');

const router = express.Router();

// GET all watchlist entries
router.get('/', async (req, res) => {
    const entries = await Watchlist.findAll({
        include: [
            User,
            {
                model: Movie,
                include: StreamingService
            }
        ]
    });

    res.status(200).json(entries);
});

// GET watchlist for a specific user
router.get('/user/:userId', async (req, res) => {
    const user = await User.findByPk(req.params.userId);

    if (!user) {
        return res.status(404).json({
            error: 'User not found'
        });
    }

    const entries = await Watchlist.findAll({
        where: {
            userId: req.params.userId
        },
        include: [
            {
                model: Movie,
                include: StreamingService
            }
        ]
    });

    res.status(200).json(entries);
});

// GET watchlist entry by ID
router.get('/:id', async (req, res) => {
    const entry = await Watchlist.findByPk(req.params.id, {
        include: [User, Movie]
    });

    if (!entry) {
        return res.status(404).json({
            error: 'Watchlist entry not found'
        });
    }

    res.status(200).json(entry);
});

// POST a movie to a user's watchlist
router.post('/', async (req, res) => {
    const { userId, movieId, status, rating } = req.body;

    const user = await User.findByPk(userId);
    const movie = await Movie.findByPk(movieId);

    if (!user || !movie) {
        return res.status(400).json({
            error: 'A valid userId and movieId are required'
        });
    }

    const entry = await Watchlist.create({
        userId,
        movieId,
        status,
        rating
    });

    res.status(201).json(entry);
});

// PUT update watchlist status or rating
router.put('/:id', async (req, res) => {
    const entry = await Watchlist.findByPk(req.params.id);

    if (!entry) {
        return res.status(404).json({
            error: 'Watchlist entry not found'
        });
    }

    const { userId, movieId, status, rating } = req.body;

    await entry.update({
        userId,
        movieId,
        status,
        rating
    });

    res.status(200).json(entry);
});

// DELETE a watchlist entry
router.delete('/:id', async (req, res) => {
    const entry = await Watchlist.findByPk(req.params.id);

    if (!entry) {
        return res.status(404).json({
            error: 'Watchlist entry not found'
        });
    }

    await entry.destroy();

    res.status(200).json({
        message: 'Movie removed from watchlist'
    });
});

module.exports = router;