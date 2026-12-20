const express = require('express');
const { Op } = require('sequelize');
const {
    Movie,
    StreamingService
} = require('../database/setup');

const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

// GET all movies with search, filtering, sorting and pagination
router.get('/', async (req, res) => {
    const {
        search,
        genre,
        page = '1',
        limit = '10',
        sortBy = 'id',
        order = 'ASC'
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    // Validate pagination
    if (
        !Number.isSafeInteger(pageNumber) ||
        pageNumber < 1 ||
        !Number.isSafeInteger(limitNumber) ||
        limitNumber < 1 ||
        limitNumber > 100 ||
        !Number.isSafeInteger((pageNumber - 1) * limitNumber)
    ) {
        return res.status(400).json({
            error: 'Page must be a positive integer and limit must be between 1 and 100'
        });
    }

    // Validate sorting
    const allowedSortFields = [
        'id',
        'title',
        'releaseDate',
        'genre',
        'duration'
    ];

    if (
        !allowedSortFields.includes(sortBy) ||
        typeof order !== 'string' ||
        !['ASC', 'DESC'].includes(order.toUpperCase())
    ) {
        return res.status(400).json({
            error: 'Invalid sorting parameters'
        });
    }

    const where = {};

    // Search by movie title
    if (search !== undefined) {
        if (typeof search !== 'string' || !search.trim()) {
            return res.status(400).json({
                error: 'Search must be a non-empty string'
            });
        }

        where.title = {
            [Op.like]: `%${search.trim()}%`
        };
    }

    // Filter by genre
    if (genre !== undefined) {
        if (typeof genre !== 'string' || !genre.trim()) {
            return res.status(400).json({
                error: 'Genre must be a non-empty string'
            });
        }

        where.genre = genre.trim();
    }

    // Retrieve matching movies
    const { count, rows } = await Movie.findAndCountAll({
        where,
        include: StreamingService,
        distinct: true,
        limit: limitNumber,
        offset: (pageNumber - 1) * limitNumber,
        order: [
            [sortBy, order.toUpperCase()],
            ['id', 'ASC']
        ]
    });

    res.status(200).json({
        totalMovies: count,
        totalPages: Math.ceil(count / limitNumber),
        currentPage: pageNumber,
        limit: limitNumber,
        movies: rows
    });
});

// GET movie by ID
router.get('/:id', async (req, res) => {
    const movie = await Movie.findByPk(req.params.id, {
        include: StreamingService
    });

    if (!movie) {
        return res.status(404).json({
            error: 'Movie not found'
        });
    }

    res.status(200).json(movie);
});

// POST a new movie
router.post('/', requireRole('admin'), async (req, res) => {
    const { title, releaseDate, genre, duration } = req.body;

    const movie = await Movie.create({
        title,
        releaseDate,
        genre,
        duration
    });

    res.status(201).json(movie);
});

// PUT update a movie
router.put('/:id', requireRole('admin'), async (req, res) => {
    const movie = await Movie.findByPk(req.params.id);

    if (!movie) {
        return res.status(404).json({
            error: 'Movie not found'
        });
    }

    const { title, releaseDate, genre, duration } = req.body;

    await movie.update({
        title,
        releaseDate,
        genre,
        duration
    });

    res.status(200).json(movie);
});

// DELETE a movie
router.delete('/:id', requireRole('admin'), async (req, res) => {
    const movie = await Movie.findByPk(req.params.id);

    if (!movie) {
        return res.status(404).json({
            error: 'Movie not found'
        });
    }

    await movie.destroy();

    res.status(200).json({
        message: 'Movie deleted successfully'
    });
});

module.exports = router;