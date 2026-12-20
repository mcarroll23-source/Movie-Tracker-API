const express = require('express');
require('dotenv').config();

const { setupDatabase } = require('./database/setup');
const initializeAdmin = require('./database/initializeAdmin');
const logger = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const movieRoutes = require('./routes/movies');
const watchlistRoutes = require('./routes/watchlist');
const streamingServiceRoutes = require('./routes/streamingServices');
const movieStreamingRoutes = require('./routes/movieStreamingServices');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(logger);
app.use(express.json());

// Home endpoint
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Welcome to the Movie Tracker API',
        version: '1.0.0',
        endpoints: {
            register: '/api/auth/register',
            login: '/api/auth/login',
            logout: '/api/auth/logout',
            profile: '/api/auth/me',
            users: '/api/users',
            movies: '/api/movies',
            watchlist: '/api/watchlist',
            streamingServices: '/api/streaming-services',
            movieStreamingServices: '/api/movie-streaming-services'
        }
    });
});

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK'
    });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/streaming-services', streamingServiceRoutes);
app.use('/api/movie-streaming-services', movieStreamingRoutes);

// Handle unknown endpoints
app.use((req, res) => {
    res.status(404).json({
        error: 'Endpoint not found'
    });
});

// Error handling middleware
app.use(errorHandler);

// Start the server
async function startServer() {
    try {
        if (
            !process.env.JWT_SECRET ||
            process.env.JWT_SECRET.length < 32
        ) {
            throw new Error('A secure JWT_SECRET is required');
        }
        await setupDatabase();
        await initializeAdmin();

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Unable to start server:', error.message);
        process.exitCode = 1;
    }
}

// Do not start the server when running tests
if (require.main === module) {
    startServer();
}

// Export app for Jest and Supertest
module.exports = app;