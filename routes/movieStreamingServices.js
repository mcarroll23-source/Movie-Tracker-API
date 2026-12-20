const express = require('express');
const {
    MovieStreamingService,
    Movie,
    StreamingService
} = require('../database/setup');

const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

// GET all movie streaming relationships
router.get('/', async (req, res) => {
    const relationships = await MovieStreamingService.findAll();

    res.status(200).json(relationships);
});

// GET a specific movie streaming relationship
router.get('/:movieId/:streamingServiceId', async (req, res) => {
    const relationship = await MovieStreamingService.findOne({
        where: {
            movieId: req.params.movieId,
            streamingServiceId: req.params.streamingServiceId
        }
    });

    if (!relationship) {
        return res.status(404).json({
            error: 'Streaming relationship not found'
        });
    }

    res.status(200).json(relationship);
});

// POST connect a movie to a streaming service
router.post('/', requireRole('admin'), async (req, res) => {
    const { movieId, streamingServiceId } = req.body;

    const movie = await Movie.findByPk(movieId);
    const service = await StreamingService.findByPk(
        streamingServiceId
    );

    if (!movie || !service) {
        return res.status(400).json({
            error: 'Valid movie and streaming service IDs are required'
        });
    }

    const relationship = await MovieStreamingService.create({
        movieId,
        streamingServiceId
    });

    res.status(201).json(relationship);
});

// PUT change a movie streaming relationship
router.put('/:movieId/:streamingServiceId', requireRole('admin'), async (req, res) => {
    const where = {
        movieId: req.params.movieId,
        streamingServiceId: req.params.streamingServiceId
    };

    const relationship = await MovieStreamingService.findOne({
        where
    });

    if (!relationship) {
        return res.status(404).json({
            error: 'Streaming relationship not found'
        });
    }

    const movieId = req.body.movieId ?? relationship.movieId;
    const streamingServiceId = req.body.streamingServiceId
        ?? relationship.streamingServiceId;

    const movie = await Movie.findByPk(movieId);
    const service = await StreamingService.findByPk(
        streamingServiceId
    );

    if (!movie || !service) {
        return res.status(400).json({
            error: 'Invalid movie or streaming service ID'
        });
    }

    await MovieStreamingService.update(
        { movieId, streamingServiceId },
        { where }
    );

    res.status(200).json({
        message: 'Streaming relationship updated',
        movieId,
        streamingServiceId
    });
});

// DELETE a movie streaming relationship
router.delete('/:movieId/:streamingServiceId', requireRole('admin'), async (req, res) => {
    const deleted = await MovieStreamingService.destroy({
        where: {
            movieId: req.params.movieId,
            streamingServiceId: req.params.streamingServiceId
        }
    });

    if (!deleted) {
        return res.status(404).json({
            error: 'Streaming relationship not found'
        });
    }

    res.status(200).json({
        message: 'Streaming relationship deleted'
    });
});

module.exports = router;