process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'movie-tracker-automated-testing-secret-only';
process.env.JWT_EXPIRES_IN = '1h';

const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');
const app = require('../server');

const {
    sequelize,
    User,
    Movie,
    StreamingService,
    Watchlist
} = require('../database/setup');

const TEST_PASSWORD = 'AutomatedTestPassword2026!';

let admin;
let user;
let otherUser;
let adminToken;
let userToken;
let passwordHash;

// Generate authentication tokens for test users
function createToken(account, expiresIn = '1h') {
    return jwt.sign(
        {
            id: account.id,
            role: account.role
        },
        process.env.JWT_SECRET,
        {
            algorithm: 'HS256',
            expiresIn,
            jwtid: randomUUID()
        }
    );
}

// Send authenticated API requests
function auth(method, endpoint, token = userToken) {
    return request(app)[method](endpoint)
        .set('Authorization', `Bearer ${token}`);
}

// Create a test movie
async function createMovie(overrides = {}) {
    return Movie.create({
        title: 'Interstellar',
        releaseDate: '2014-11-07',
        genre: 'Science Fiction',
        duration: 169,
        ...overrides
    });
}

// Create a test streaming service
async function createService() {
    return StreamingService.create({
        name: 'Netflix',
        website: 'https://www.netflix.com'
    });
}

// Create sample movies for advanced functionality tests
async function createSampleMovies() {
    await Movie.bulkCreate([
        {
            title: 'Interstellar',
            releaseDate: '2014-11-07',
            genre: 'Science Fiction',
            duration: 169
        },
        {
            title: 'The Dark Knight',
            releaseDate: '2008-07-18',
            genre: 'Action',
            duration: 152
        },
        {
            title: 'Inception',
            releaseDate: '2010-07-16',
            genre: 'Science Fiction',
            duration: 148
        },
        {
            title: 'The Avengers',
            releaseDate: '2012-05-04',
            genre: 'Action',
            duration: 143
        }
    ]);
}

// Prepare reusable password hash
beforeAll(async () => {
    passwordHash = await bcrypt.hash(TEST_PASSWORD, 4);
});

// Reset only the in-memory test database
beforeEach(async () => {
    if (sequelize.options.storage !== ':memory:') {
        throw new Error('Tests must use an in-memory database');
    }

    await sequelize.sync({ force: true });

    admin = await User.create({
        name: 'Test Admin',
        email: 'admin@example.com',
        password: passwordHash,
        role: 'admin'
    });

    user = await User.create({
        name: 'Test User',
        email: 'user@example.com',
        password: passwordHash,
        role: 'user'
    });

    otherUser = await User.create({
        name: 'Other User',
        email: 'other@example.com',
        password: passwordHash,
        role: 'user'
    });

    adminToken = createToken(admin);
    userToken = createToken(user);
});

afterAll(async () => {
    await sequelize.close();
});

// ==========================================
// AUTHENTICATION AND SECURITY
// ==========================================

describe('Authentication API', () => {

    test('Register a new user', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'New User',
                email: 'new@example.com',
                password: TEST_PASSWORD
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.user.role).toBe('user');
        expect(response.body.user.password).toBeUndefined();
    });

    test('Reject duplicate registration', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Duplicate User',
                email: user.email,
                password: TEST_PASSWORD
            });

        expect(response.statusCode).toBe(409);
    });

    test('Reject weak passwords', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'New User',
                email: 'new@example.com',
                password: '123'
            });

        expect(response.statusCode).toBe(400);
    });

    test('Store passwords securely using bcrypt', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Secure User',
                email: 'secure@example.com',
                password: TEST_PASSWORD
            });

        expect(response.statusCode).toBe(201);

        const account = await User.unscoped().findOne({
            where: { email: 'secure@example.com' }
        });

        expect(account.password).not.toBe(TEST_PASSWORD);
        expect(await bcrypt.compare(
            TEST_PASSWORD,
            account.password
        )).toBe(true);
    });

    test('Prevent registration as an administrator', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'New User',
                email: 'new@example.com',
                password: TEST_PASSWORD,
                role: 'admin'
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.user.role).toBe('user');
    });

    test('Login successfully and return a valid JWT', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: user.email,
                password: TEST_PASSWORD
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.token).toBeDefined();

        const decoded = jwt.verify(
            response.body.token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        expect(decoded.id).toBe(user.id);
        expect(decoded.jti).toBeDefined();
        expect(decoded.exp).toBeDefined();
    });

    test('Reject incorrect login credentials', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: user.email,
                password: 'IncorrectPassword!'
            });

        expect(response.statusCode).toBe(401);
    });

    test('Reject requests without authentication', async () => {
        const response = await request(app)
            .get('/api/auth/me');

        expect(response.statusCode).toBe(401);
    });

    test('Reject invalid JWT tokens', async () => {
        const response = await auth(
            'get',
            '/api/auth/me',
            'invalid-token'
        );

        expect(response.statusCode).toBe(401);
    });

    test('Reject expired JWT tokens', async () => {
        const expiredToken = createToken(user, -10);

        const response = await auth(
            'get',
            '/api/auth/me',
            expiredToken
        );

        expect(response.statusCode).toBe(401);
    });

    test('Return the authenticated user profile', async () => {
        const response = await auth('get', '/api/auth/me');

        expect(response.statusCode).toBe(200);
        expect(response.body.id).toBe(user.id);
        expect(response.body.password).toBeUndefined();
    });

    test('Logout and reject revoked tokens', async () => {
        const logout = await auth('post', '/api/auth/logout');

        expect(logout.statusCode).toBe(200);

        const response = await auth('get', '/api/auth/me');

        expect(response.statusCode).toBe(401);
    });
});

// ==========================================
// USERS AND ROLE-BASED ACCESS CONTROL
// ==========================================

describe('Users API', () => {

    test('Administrator can create a user', async () => {
        const response = await auth(
            'post', '/api/users', adminToken
        ).send({
            name: 'New User',
            email: 'new@example.com',
            password: TEST_PASSWORD
        });

        expect(response.statusCode).toBe(201);
        expect(response.body.name).toBe('New User');
        expect(response.body.password).toBeUndefined();
    });

    test('Reject an invalid email', async () => {
        const response = await auth(
            'post', '/api/users', adminToken
        ).send({
            name: 'New User',
            email: 'invalid-email',
            password: TEST_PASSWORD
        });

        expect(response.statusCode).toBe(400);
    });

    test('Return 404 for a missing user', async () => {
        const response = await auth(
            'get', '/api/users/999', adminToken
        );

        expect(response.statusCode).toBe(404);
    });

    test('Administrator can list all users', async () => {
        const response = await auth(
            'get', '/api/users', adminToken
        );

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(3);

        response.body.forEach(account => {
            expect(account.password).toBeUndefined();
        });
    });

    test('Regular user cannot list all users', async () => {
        const response = await auth('get', '/api/users');

        expect(response.statusCode).toBe(403);
    });

    test('Regular user can access their own account', async () => {
        const response = await auth(
            'get', `/api/users/${user.id}`
        );

        expect(response.statusCode).toBe(200);
        expect(response.body.id).toBe(user.id);
    });

    test('Regular user cannot access another account', async () => {
        const response = await auth(
            'get', `/api/users/${otherUser.id}`
        );

        expect(response.statusCode).toBe(403);
    });

    test('Regular user cannot promote themselves', async () => {
        const response = await auth(
            'put', `/api/users/${user.id}`
        ).send({
            role: 'admin'
        });

        expect(response.statusCode).toBe(403);
    });

    test('Administrator can delete another user', async () => {
        const response = await auth(
            'delete', `/api/users/${otherUser.id}`, adminToken
        );

        expect(response.statusCode).toBe(200);
        expect(await User.findByPk(otherUser.id)).toBeNull();
    });
});

// ==========================================
// MOVIES API
// ==========================================

describe('Movies API', () => {

    test('Administrator can create a movie', async () => {
        const response = await auth(
            'post', '/api/movies', adminToken
        ).send({
            title: 'Interstellar',
            releaseDate: '2014-11-07',
            genre: 'Science Fiction',
            duration: 169
        });

        expect(response.statusCode).toBe(201);
        expect(response.body.title).toBe('Interstellar');
    });

    test('Reject an invalid movie duration', async () => {
        const response = await auth(
            'post', '/api/movies', adminToken
        ).send({
            title: 'Invalid Movie',
            releaseDate: '2020-01-01',
            genre: 'Action',
            duration: -10
        });

        expect(response.statusCode).toBe(400);
    });

    test('Return 404 for a missing movie', async () => {
        const response = await auth('get', '/api/movies/999');

        expect(response.statusCode).toBe(404);
    });

    test('Regular user can view movies', async () => {
        await createMovie();

        const response = await auth('get', '/api/movies');

        expect(response.statusCode).toBe(200);
        expect(response.body.totalMovies).toBe(1);
    });

    test('Regular user cannot create movies', async () => {
        const response = await auth('post', '/api/movies')
            .send({
                title: 'Unauthorized Movie',
                releaseDate: '2020-01-01',
                genre: 'Action',
                duration: 120
            });

        expect(response.statusCode).toBe(403);
    });

    test('Administrator can update a movie', async () => {
        const movie = await createMovie();

        const response = await auth(
            'put', `/api/movies/${movie.id}`, adminToken
        ).send({
            duration: 170
        });

        expect(response.statusCode).toBe(200);
        expect(response.body.duration).toBe(170);
    });

    test('Administrator can delete a movie', async () => {
        const movie = await createMovie();

        const response = await auth(
            'delete', `/api/movies/${movie.id}`, adminToken
        );

        expect(response.statusCode).toBe(200);
        expect(await Movie.findByPk(movie.id)).toBeNull();
    });
});

// ==========================================
// STREAMING SERVICES API
// ==========================================

describe('Streaming Services API', () => {

    test('Administrator can create a streaming service', async () => {
        const response = await auth(
            'post', '/api/streaming-services', adminToken
        ).send({
            name: 'Netflix',
            website: 'https://www.netflix.com'
        });

        expect(response.statusCode).toBe(201);
        expect(response.body.name).toBe('Netflix');
    });

    test('Reject an invalid website', async () => {
        const response = await auth(
            'post', '/api/streaming-services', adminToken
        ).send({
            name: 'Invalid Service',
            website: 'invalid-website'
        });

        expect(response.statusCode).toBe(400);
    });

    test('Regular user can view streaming services', async () => {
        await createService();

        const response = await auth(
            'get', '/api/streaming-services'
        );

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(1);
    });

    test('Regular user cannot create streaming services', async () => {
        const response = await auth(
            'post', '/api/streaming-services'
        ).send({
            name: 'Netflix',
            website: 'https://www.netflix.com'
        });

        expect(response.statusCode).toBe(403);
    });

    test('Administrator can delete a streaming service', async () => {
        const service = await createService();

        const response = await auth(
            'delete',
            `/api/streaming-services/${service.id}`,
            adminToken
        );

        expect(response.statusCode).toBe(200);
    });
});

// ==========================================
// WATCHLIST AND RESOURCE OWNERSHIP
// ==========================================

describe('Watchlist API', () => {

    test('Add a movie to your own watchlist', async () => {
        const movie = await createMovie();

        const response = await auth('post', '/api/watchlist')
            .send({
                movieId: movie.id,
                status: 'planned'
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.userId).toBe(user.id);
        expect(response.body.status).toBe('planned');
    });

    test('Reject invalid user and movie IDs', async () => {
        const response = await auth(
            'post', '/api/watchlist', adminToken
        ).send({
            userId: 999,
            movieId: 999,
            status: 'planned'
        });

        expect(response.statusCode).toBe(400);
    });

    test('Reject a rating greater than 10', async () => {
        const movie = await createMovie();

        const response = await auth('post', '/api/watchlist')
            .send({
                movieId: movie.id,
                status: 'watched',
                rating: 15
            });

        expect(response.statusCode).toBe(400);
    });

    test('Users only see their own watchlist entries', async () => {
        const movie = await createMovie();

        await Watchlist.create({
            userId: user.id,
            movieId: movie.id,
            status: 'planned'
        });

        await Watchlist.create({
            userId: otherUser.id,
            movieId: movie.id,
            status: 'planned'
        });

        const response = await auth('get', '/api/watchlist');

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(1);
        expect(response.body[0].userId).toBe(user.id);
    });

    test('Cannot view another users watchlist entry', async () => {
        const movie = await createMovie();

        const entry = await Watchlist.create({
            userId: otherUser.id,
            movieId: movie.id,
            status: 'planned'
        });

        const response = await auth(
            'get', `/api/watchlist/${entry.id}`
        );

        expect(response.statusCode).toBe(403);
    });

    test('Cannot add movies to another users watchlist', async () => {
        const movie = await createMovie();

        const response = await auth('post', '/api/watchlist')
            .send({
                userId: otherUser.id,
                movieId: movie.id,
                status: 'planned'
            });

        expect(response.statusCode).toBe(403);
    });

    test('Cannot update another users watchlist entry', async () => {
        const movie = await createMovie();

        const entry = await Watchlist.create({
            userId: otherUser.id,
            movieId: movie.id,
            status: 'planned'
        });

        const response = await auth(
            'put', `/api/watchlist/${entry.id}`
        ).send({
            status: 'watched',
            rating: 9
        });

        expect(response.statusCode).toBe(403);
    });

    test('Cannot delete another users watchlist entry', async () => {
        const movie = await createMovie();

        const entry = await Watchlist.create({
            userId: otherUser.id,
            movieId: movie.id,
            status: 'planned'
        });

        const response = await auth(
            'delete', `/api/watchlist/${entry.id}`
        );

        expect(response.statusCode).toBe(403);
    });

    test('Can update your own watchlist entry', async () => {
        const movie = await createMovie();

        const entry = await Watchlist.create({
            userId: user.id,
            movieId: movie.id,
            status: 'planned'
        });

        const response = await auth(
            'put', `/api/watchlist/${entry.id}`
        ).send({
            status: 'watched',
            rating: 9
        });

        expect(response.statusCode).toBe(200);
        expect(response.body.rating).toBe(9);
        expect(response.body.status).toBe('watched');
    });

    test('Can delete your own watchlist entry', async () => {
        const movie = await createMovie();

        const entry = await Watchlist.create({
            userId: user.id,
            movieId: movie.id,
            status: 'planned'
        });

        const response = await auth(
            'delete', `/api/watchlist/${entry.id}`
        );

        expect(response.statusCode).toBe(200);
        expect(await Watchlist.findByPk(entry.id)).toBeNull();
    });

    test('Administrator can view all watchlist entries', async () => {
        const movie = await createMovie();

        await Watchlist.create({
            userId: user.id,
            movieId: movie.id,
            status: 'planned'
        });

        await Watchlist.create({
            userId: otherUser.id,
            movieId: movie.id,
            status: 'planned'
        });

        const response = await auth(
            'get', '/api/watchlist', adminToken
        );

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(2);
    });
});

// ==========================================
// MOVIE STREAMING RELATIONSHIPS
// ==========================================

describe('Movie Streaming Relationships API', () => {

    test('Administrator can connect movies and services', async () => {
        const movie = await createMovie();
        const service = await createService();

        const response = await auth(
            'post', '/api/movie-streaming-services', adminToken
        ).send({
            movieId: movie.id,
            streamingServiceId: service.id
        });

        expect(response.statusCode).toBe(201);
        expect(response.body.movieId).toBe(movie.id);
    });

    test('Reject invalid streaming relationships', async () => {
        const response = await auth(
            'post', '/api/movie-streaming-services', adminToken
        ).send({
            movieId: 999,
            streamingServiceId: 999
        });

        expect(response.statusCode).toBe(400);
    });

    test('Regular user cannot create relationships', async () => {
        const movie = await createMovie();
        const service = await createService();

        const response = await auth(
            'post', '/api/movie-streaming-services'
        ).send({
            movieId: movie.id,
            streamingServiceId: service.id
        });

        expect(response.statusCode).toBe(403);
    });

    test('Movie response includes associated streaming services', async () => {
        const movie = await createMovie();
        const service = await createService();

        const relationship = await auth(
            'post', '/api/movie-streaming-services', adminToken
        ).send({
            movieId: movie.id,
            streamingServiceId: service.id
        });

        expect(relationship.statusCode).toBe(201);

        const response = await auth(
            'get', `/api/movies/${movie.id}`
        );

        expect(response.statusCode).toBe(200);
        expect(response.body.StreamingServices).toHaveLength(1);
        expect(response.body.StreamingServices[0].name).toBe('Netflix');
    });
});

// ==========================================
// ADVANCED API FUNCTIONALITY
// ==========================================

describe('Advanced Movie Functionality', () => {

    beforeEach(async () => {
        await createSampleMovies();
    });

    test('Return default pagination information', async () => {
        const response = await auth('get', '/api/movies');

        expect(response.statusCode).toBe(200);
        expect(response.body.totalMovies).toBe(4);
        expect(response.body.totalPages).toBe(1);
        expect(response.body.currentPage).toBe(1);
        expect(response.body.limit).toBe(10);
    });

    test('Search movies by title', async () => {
        const response = await auth(
            'get', '/api/movies?search=Interstellar'
        );

        expect(response.statusCode).toBe(200);
        expect(response.body.totalMovies).toBe(1);
        expect(response.body.movies[0].title).toBe('Interstellar');
    });

    test('Filter movies by genre', async () => {
        const response = await auth(
            'get', '/api/movies?genre=Action'
        );

        expect(response.statusCode).toBe(200);
        expect(response.body.totalMovies).toBe(2);

        response.body.movies.forEach(movie => {
            expect(movie.genre).toBe('Action');
        });
    });

    test('Return the first page of movies', async () => {
        const response = await auth(
            'get', '/api/movies?page=1&limit=2'
        );

        expect(response.statusCode).toBe(200);
        expect(response.body.totalMovies).toBe(4);
        expect(response.body.totalPages).toBe(2);
        expect(response.body.movies).toHaveLength(2);
        expect(response.body.movies[0].title).toBe('Interstellar');
    });

    test('Return the second page of movies', async () => {
        const response = await auth(
            'get', '/api/movies?page=2&limit=2'
        );

        expect(response.statusCode).toBe(200);
        expect(response.body.currentPage).toBe(2);
        expect(response.body.movies).toHaveLength(2);
        expect(response.body.movies[0].title).toBe('Inception');
    });

    test('Combine search and genre filtering', async () => {
        const response = await auth(
            'get', '/api/movies?search=The&genre=Action'
        );

        expect(response.statusCode).toBe(200);
        expect(response.body.totalMovies).toBe(2);
    });

    test('Sort movies alphabetically', async () => {
        const response = await auth(
            'get', '/api/movies?sortBy=title&order=ASC'
        );

        expect(response.statusCode).toBe(200);

        expect(response.body.movies.map(movie => movie.title))
            .toEqual([
                'Inception',
                'Interstellar',
                'The Avengers',
                'The Dark Knight'
            ]);
    });

    test('Sort movies by duration descending', async () => {
        const response = await auth(
            'get', '/api/movies?sortBy=duration&order=DESC'
        );

        expect(response.statusCode).toBe(200);

        expect(response.body.movies.map(movie => movie.duration))
            .toEqual([169, 152, 148, 143]);
    });

    test('Reject invalid pagination parameters', async () => {
        const response = await auth(
            'get', '/api/movies?page=0&limit=3'
        );

        expect(response.statusCode).toBe(400);
    });

    test('Reject invalid sorting parameters', async () => {
        const response = await auth(
            'get', '/api/movies?sortBy=password&order=ASC'
        );

        expect(response.statusCode).toBe(400);
    });
});
