const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

// Configure SQLite database storage
const databaseStorage = process.env.NODE_ENV === 'test'
    ? ':memory:'
    : process.env.DB_PATH ||
      path.join(__dirname, process.env.DB_NAME || 'movies.db');

// Connect to SQLite database
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: databaseStorage,
    logging: false
});

// Import database models
const User = require('./models/User')(sequelize);
const Movie = require('./models/Movie')(sequelize);
const Watchlist = require('./models/Watchlist')(sequelize);
const StreamingService = require('./models/StreamingService')(sequelize);
const MovieStreamingService = require('./models/MovieStreamingService')(sequelize);
const RevokedToken = require('./models/RevokedToken')(sequelize);

// User and watchlist relationship
User.hasMany(Watchlist, {
    foreignKey: 'userId',
    onDelete: 'CASCADE'
});

Watchlist.belongsTo(User, {
    foreignKey: 'userId'
});

// Movie and watchlist relationship
Movie.hasMany(Watchlist, {
    foreignKey: 'movieId',
    onDelete: 'CASCADE'
});

Watchlist.belongsTo(Movie, {
    foreignKey: 'movieId'
});

// Many-to-many relationship between movies
// and streaming services
Movie.belongsToMany(StreamingService, {
    through: MovieStreamingService,
    foreignKey: 'movieId',
    otherKey: 'streamingServiceId',
    onDelete: 'CASCADE'
});

StreamingService.belongsToMany(Movie, {
    through: MovieStreamingService,
    foreignKey: 'streamingServiceId',
    otherKey: 'movieId',
    onDelete: 'CASCADE'
});

// Initialize database
async function setupDatabase() {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log('Database connected and tables created');
}

// Run setup when called directly
if (require.main === module) {
    setupDatabase()
        .then(() => sequelize.close())
        .catch(async (error) => {
            console.error('Database setup failed:', error.message);
            await sequelize.close();
            process.exitCode = 1;
        });
}

// Export database and models
module.exports = {
    sequelize,
    User,
    Movie,
    Watchlist,
    StreamingService,
    MovieStreamingService,
    RevokedToken,
    setupDatabase
};