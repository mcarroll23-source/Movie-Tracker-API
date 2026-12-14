function errorHandler(err, req, res, next) {

    // Handle duplicate database records
    if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({
            error: 'This record already exists'
        });
    }

    // Handle invalid or missing data
    if (err.name === 'SequelizeValidationError') {
        return res.status(400).json({
            error: 'Validation failed',
            details: err.errors.map(error => error.message)
        });
    }

    // Handle invalid foreign keys
    if (err.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(400).json({
            error: 'Invalid related resource ID'
        });
    }

    // Handle invalid JSON
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'Invalid JSON request'
        });
    }

    // Handle unexpected errors
    console.error(err.message);

    res.status(500).json({
        error: 'Internal server error'
    });
}

module.exports = errorHandler;