const express = require('express');
const {
    Movie,
    StreamingService
} = require('../database/setup');

const router = express.Router();

// GET all movies and their streaming services
router.get('/', async (req, res) => {
    const movies = await Movie.findAll({
        include: StreamingService
    });

    res.status(200).json(movies);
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
router.post('/', async (req, res) => {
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
router.put('/:id', async (req, res) => {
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
router.delete('/:id', async (req, res) => {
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