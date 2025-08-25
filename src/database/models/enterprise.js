const { Sequelize } = require("sequelize");

module.exports = (sequelize) => {
    const Enterprise = sequelize.define("Enterprise", {
        name: {
            type: Sequelize.STRING,
            allowNull: true,
        },
        description: {
            type: Sequelize.STRING,
            allowNull: true,
        },
        ruc: {
            type: Sequelize.STRING,
            allowNull: true,
        }
    });

    return Enterprise;
};
