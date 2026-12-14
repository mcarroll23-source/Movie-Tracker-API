const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('StreamingService', {
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                notEmpty: true
            }
        },
        website: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                isUrl: true
            }
        }
    });
};