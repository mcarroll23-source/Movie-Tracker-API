const express = require('express');
const {
    Watchlist,
    User,
    Movie,
    StreamingService
} = require('../database/setup');

const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

// Check whether a user owns a watchlist entry or is an admin
function canAccessWatchlist(req, userId) {
    return (
        req.user.role === 'admin' ||
        String(req.user.id) === String(userId)
    );
}

// GET watchlist entries
// Admins see all entries; regular users see only their own
router.get('/', async (req, res) => {
    const where = req.user.role === 'admin'
        ? {}
        : { userId: req.user.id };

    const entries = await Watchlist.findAll({
        where,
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
    if (!canAccessWatchlist(req, req.params.userId)) {
        return res.status(403).json({
            error: 'You can only access your own watchlist'
        });
    }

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

    if (!canAccessWatchlist(req, entry.userId)) {
        return res.status(403).json({
            error: 'You can only access your own watchlist'
        });
    }

    res.status(200).json(entry);
});

// POST add a movie to a watchlist
router.post('/', async (req, res) => {
    const { userId, movieId, status, rating } = req.body || {};

    const ownerId = userId === undefined
        ? req.user.id
        : userId;

    if (!canAccessWatchlist(req, ownerId)) {
        return res.status(403).json({
            error: 'You can only add movies to your own watchlist'
        });
    }

    if (
        !Number.isSafeInteger(Number(ownerId)) ||
        Number(ownerId) < 1 ||
        !Number.isSafeInteger(Number(movieId)) ||
        Number(movieId) < 1
    ) {
        return res.status(400).json({
            error: 'A valid userId and movieId are required'
        });
    }

    const user = await User.findByPk(ownerId);
    const movie = await Movie.findByPk(movieId);

    if (!user || !movie) {
        return res.status(400).json({
            error: 'A valid userId and movieId are required'
        });
    }

    const entry = await Watchlist.create({
        userId: ownerId,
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

    if (!canAccessWatchlist(req, entry.userId)) {
        return res.status(403).json({
            error: 'You can only update your own watchlist'
        });
    }

    const { userId, movieId, status, rating } = req.body || {};

    // Prevent ownership transfers
    if (
        userId !== undefined &&
        String(userId) !== String(entry.userId)
    ) {
        return res.status(403).json({
            error: 'Watchlist ownership cannot be changed'
        });
    }

    const updates = {};

    if (movieId !== undefined) {
        if (
            !Number.isSafeInteger(Number(movieId)) ||
            Number(movieId) < 1
        ) {
            return res.status(400).json({
                error: 'A valid movieId is required'
            });
        }

        const movie = await Movie.findByPk(movieId);

        if (!movie) {
            return res.status(400).json({
                error: 'A valid movieId is required'
            });
        }

        updates.movieId = movieId;
    }

    if (status !== undefined) {
        updates.status = status;
    }

    if (rating !== undefined) {
        updates.rating = rating;
    }

    await entry.update(updates);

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

    if (!canAccessWatchlist(req, entry.userId)) {
        return res.status(403).json({
            error: 'You can only delete your own watchlist entries'
        });
    }

    await entry.destroy();

    res.status(200).json({
        message: 'Movie removed from watchlist'
    });
});

module.exports = router;