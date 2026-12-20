const express = require('express');
const {
    StreamingService,
    Movie
} = require('../database/setup');

const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

// GET all streaming services
router.get('/', async (req, res) => {
    const services = await StreamingService.findAll({
        include: Movie
    });

    res.status(200).json(services);
});

// GET streaming service by ID
router.get('/:id', async (req, res) => {
    const service = await StreamingService.findByPk(
        req.params.id,
        { include: Movie }
    );

    if (!service) {
        return res.status(404).json({
            error: 'Streaming service not found'
        });
    }

    res.status(200).json(service);
});

// POST a new streaming service
router.post('/', requireRole('admin'), async (req, res) => {
    const { name, website } = req.body;

    const service = await StreamingService.create({
        name,
        website
    });

    res.status(201).json(service);
});

// PUT update a streaming service
router.put('/:id', requireRole('admin'), async (req, res) => {
    const service = await StreamingService.findByPk(
        req.params.id
    );

    if (!service) {
        return res.status(404).json({
            error: 'Streaming service not found'
        });
    }

    const { name, website } = req.body;

    await service.update({ name, website });

    res.status(200).json(service);
});

// DELETE a streaming service
router.delete('/:id', requireRole('admin'), async (req, res) => {
    const service = await StreamingService.findByPk(
        req.params.id
    );

    if (!service) {
        return res.status(404).json({
            error: 'Streaming service not found'
        });
    }

    await service.destroy();

    res.status(200).json({
        message: 'Streaming service deleted successfully'
    });
});

module.exports = router;