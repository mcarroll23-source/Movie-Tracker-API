const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('Watchlist', {
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        movieId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        status: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'planned',
            validate: {
                isIn: [['planned', 'watching', 'watched']]
            }
        },
        rating: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: null,
            validate: {
                isInt: true,
                min: 1,
                max: 10
            }
        }
    }, {
        indexes: [
            {
                unique: true,
                fields: ['userId', 'movieId']
            }
        ],
        validate: {
            ratingRequiresWatched() {
                if (this.rating !== null &&
                    this.rating !== undefined &&
                    this.status !== 'watched') {
                    throw new Error(
                        'Only watched movies can be rated'
                    );
                }
            }
        }
    });
};