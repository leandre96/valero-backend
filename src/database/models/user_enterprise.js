const { Sequelize } = require("sequelize");

module.exports = (sequelize) => {
    const UserEnterprise = sequelize.define("user_enterprise", {
        user_id: {
            type: Sequelize.INTEGER,
            allowNull: true,
        },
        enterprise_id: {
            type: Sequelize.INTEGER,
            allowNull: true,
        }
    });

    return UserEnterprise;
};
