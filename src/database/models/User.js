const { Sequelize } = require("sequelize");
module.exports = (sequelize) => {
	const User = sequelize.define("User", {
		name: {
			type: Sequelize.STRING,
			allowNull: false,
		},
		email: {
			type: Sequelize.STRING,
			unique: true,
			allowNull: false,
		},
		password: {
			type: Sequelize.STRING,
			allowNull: false,
		},
		salt: {
			type: Sequelize.STRING,
			allowNull: false,
		},
		client_id: {
			type: Sequelize.STRING,
			allowNull: false,
		},
		date: {
			type: Sequelize.DATE(6),
		},
		isAdmin: {
			type: Sequelize.BOOLEAN, // Use Sequelize.BOOLEAN for a boolean value
			defaultValue: false, // Default to false (not admin)
		  },	  
	});

	return User;
};
