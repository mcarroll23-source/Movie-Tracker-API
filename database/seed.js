const bcrypt = require('bcryptjs');
const {
    sequelize,
    User,
    Movie,
    Watchlist,
    StreamingService,
    MovieStreamingService
} = require('./setup');

async function seedDatabase() {
    try {
        if (process.env.NODE_ENV === 'production') {
            throw new Error('Database seeding is disabled in production');
        }

        if (!process.env.SEED_PASSWORD ||
            process.env.SEED_PASSWORD.length < 12) {
            throw new Error('A valid SEED_PASSWORD is required');
        }

        // Reset database tables
        await sequelize.sync({ force: true });

        // Create sample users with securely hashed passwords
        const password = process.env.SEED_PASSWORD;

        if (!password || password.length < 12) {
            throw new Error('SEED_PASSWORD must contain at least 12 characters');
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await User.bulkCreate([
            {
                name: 'John Smith',
                email: 'john@example.com',
                password: hashedPassword,
                role: 'user'
            },
            {
                name: 'Sarah Johnson',
                email: 'sarah@example.com',
                password: hashedPassword,
                role: 'user'
            },
            {
                name: 'Mike Williams',
                email: 'mike@example.com',
                password: hashedPassword,
                role: 'admin'
            }
        ], { validate: true });

        // Create sample movies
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
                title: 'The Lord of the Rings: The Fellowship of the Ring',
                releaseDate: '2001-12-19',
                genre: 'Fantasy',
                duration: 178
            },
            {
                title: 'Spider-Man: Into the Spider-Verse',
                releaseDate: '2018-12-14',
                genre: 'Animation',
                duration: 117
            },
            {
                title: 'Top Gun: Maverick',
                releaseDate: '2022-05-27',
                genre: 'Action',
                duration: 130
            },
            {
                title: 'The Martian',
                releaseDate: '2015-10-02',
                genre: 'Science Fiction',
                duration: 144
            },
            {
                title: 'Jurassic Park',
                releaseDate: '1993-06-11',
                genre: 'Adventure',
                duration: 127
            },
            {
                title: 'Toy Story',
                releaseDate: '1995-11-22',
                genre: 'Animation',
                duration: 81
            },
            {
                title: 'The Avengers',
                releaseDate: '2012-05-04',
                genre: 'Action',
                duration: 143
            }
        ], { validate: true });

        // Create streaming services
        await StreamingService.bulkCreate([
            {
                name: 'Netflix',
                website: 'https://www.netflix.com'
            },
            {
                name: 'Hulu',
                website: 'https://www.hulu.com'
            },
            {
                name: 'Disney Plus',
                website: 'https://www.disneyplus.com'
            },
            {
                name: 'Amazon Prime Video',
                website: 'https://www.primevideo.com'
            },
            {
                name: 'Max',
                website: 'https://www.max.com'
            }
        ], { validate: true });

        // Connect movies to streaming services
        // Sample availability for demonstration only
        await MovieStreamingService.bulkCreate([
            { movieId: 1, streamingServiceId: 1 },
            { movieId: 1, streamingServiceId: 4 },
            { movieId: 2, streamingServiceId: 5 },
            { movieId: 2, streamingServiceId: 4 },
            { movieId: 3, streamingServiceId: 1 },
            { movieId: 3, streamingServiceId: 5 },
            { movieId: 4, streamingServiceId: 4 },
            { movieId: 4, streamingServiceId: 5 },
            { movieId: 5, streamingServiceId: 1 },
            { movieId: 6, streamingServiceId: 4 },
            { movieId: 7, streamingServiceId: 2 },
            { movieId: 8, streamingServiceId: 1 },
            { movieId: 9, streamingServiceId: 3 },
            { movieId: 10, streamingServiceId: 3 }
        ]);

        // Create sample watchlist entries
        await Watchlist.bulkCreate([
            {
                userId: 1,
                movieId: 1,
                status: 'watched',
                rating: 10
            },
            {
                userId: 1,
                movieId: 2,
                status: 'planned'
            },
            {
                userId: 1,
                movieId: 3,
                status: 'watching'
            },
            {
                userId: 2,
                movieId: 5,
                status: 'watched',
                rating: 9
            },
            {
                userId: 2,
                movieId: 9,
                status: 'planned'
            },
            {
                userId: 2,
                movieId: 10,
                status: 'watched',
                rating: 8
            },
            {
                userId: 3,
                movieId: 6,
                status: 'watched',
                rating: 9
            },
            {
                userId: 3,
                movieId: 7,
                status: 'planned'
            },
            {
                userId: 3,
                movieId: 8,
                status: 'planned'
            }
        ], { validate: true });

        console.log('Database seeded successfully!');
        console.log('3 users created');
        console.log('10 movies created');
        console.log('5 streaming services created');
        console.log('14 movie streaming relationships created');
        console.log('9 watchlist entries created');

    } catch (error) {
        console.error('Error seeding database:', error.message);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
}

seedDatabase();