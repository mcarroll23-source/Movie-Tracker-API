const request = require('supertest');
const app = require('../server');

const {
    sequelize,
    User,
    Movie,
    StreamingService
} = require('../database/setup');

// Create a fresh test database before each test
beforeEach(async () => {
    await sequelize.sync({ force: true });
});

// Close the database after testing
afterAll(async () => {
    await sequelize.close();
});

// User tests
describe('Users API', () => {

    test('Create a new user', async () => {
        const response = await request(app)
            .post('/api/users')
            .send({
                name: 'Test User',
                email: 'test@example.com'
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.name).toBe('Test User');
    });

    test('Reject an invalid email', async () => {
        const response = await request(app)
            .post('/api/users')
            .send({
                name: 'Test User',
                email: 'invalid-email'
            });

        expect(response.statusCode).toBe(400);
    });

    test('Return 404 for a missing user', async () => {
        const response = await request(app)
            .get('/api/users/999');

        expect(response.statusCode).toBe(404);
    });
});

// Movie tests
describe('Movies API', () => {

    test('Create a new movie', async () => {
        const response = await request(app)
            .post('/api/movies')
            .send({
                title: 'Interstellar',
                releaseDate: '2014-11-07',
                genre: 'Science Fiction',
                duration: 169
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.title).toBe('Interstellar');
    });

    test('Reject an invalid movie duration', async () => {
        const response = await request(app)
            .post('/api/movies')
            .send({
                title: 'Test Movie',
                releaseDate: '2020-01-01',
                genre: 'Action',
                duration: -10
            });

        expect(response.statusCode).toBe(400);
    });

    test('Return 404 for a missing movie', async () => {
        const response = await request(app)
            .get('/api/movies/999');

        expect(response.statusCode).toBe(404);
    });
});

// Streaming service tests
describe('Streaming Services API', () => {

    test('Create a streaming service', async () => {
        const response = await request(app)
            .post('/api/streaming-services')
            .send({
                name: 'Netflix',
                website: 'https://www.netflix.com'
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.name).toBe('Netflix');
    });

    test('Reject an invalid website', async () => {
        const response = await request(app)
            .post('/api/streaming-services')
            .send({
                name: 'Test Service',
                website: 'invalid-website'
            });

        expect(response.statusCode).toBe(400);
    });
});

// Watchlist tests
describe('Watchlist API', () => {

    test('Add a movie to a watchlist', async () => {
        const user = await User.create({
            name: 'Test User',
            email: 'test@example.com'
        });

        const movie = await Movie.create({
            title: 'Inception',
            releaseDate: '2010-07-16',
            genre: 'Science Fiction',
            duration: 148
        });

        const response = await request(app)
            .post('/api/watchlist')
            .send({
                userId: user.id,
                movieId: movie.id,
                status: 'planned'
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.status).toBe('planned');
    });

    test('Reject invalid user and movie IDs', async () => {
        const response = await request(app)
            .post('/api/watchlist')
            .send({
                userId: 999,
                movieId: 999,
                status: 'planned'
            });

        expect(response.statusCode).toBe(400);
    });

    test('Reject a rating greater than 10', async () => {
        const user = await User.create({
            name: 'Test User',
            email: 'test@example.com'
        });

        const movie = await Movie.create({
            title: 'Inception',
            releaseDate: '2010-07-16',
            genre: 'Science Fiction',
            duration: 148
        });

        const response = await request(app)
            .post('/api/watchlist')
            .send({
                userId: user.id,
                movieId: movie.id,
                status: 'watched',
                rating: 15
            });

        expect(response.statusCode).toBe(400);
    });
});

// Movie streaming relationship tests
describe('Movie Streaming Relationships API', () => {

    test('Connect a movie to a streaming service', async () => {
        const movie = await Movie.create({
            title: 'Interstellar',
            releaseDate: '2014-11-07',
            genre: 'Science Fiction',
            duration: 169
        });

        const service = await StreamingService.create({
            name: 'Netflix',
            website: 'https://www.netflix.com'
        });

        const response = await request(app)
            .post('/api/movie-streaming-services')
            .send({
                movieId: movie.id,
                streamingServiceId: service.id
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.movieId).toBe(movie.id);
    });

    test('Reject invalid streaming relationships', async () => {
        const response = await request(app)
            .post('/api/movie-streaming-services')
            .send({
                movieId: 999,
                streamingServiceId: 999
            });

        expect(response.statusCode).toBe(400);
    });
});