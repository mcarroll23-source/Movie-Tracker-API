const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('MovieStreamingService', {
        movieId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true
        },
        streamingServiceId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true
        }
    });
};