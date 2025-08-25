const { Sequelize } = require("sequelize");

module.exports = (sequelize) => {
	const Procedure = sequelize.define("Procedure", {
		external_id: {
			type: Sequelize.STRING,
			allowNull: true,
		},
		procedure_number: {
			type: Sequelize.STRING,
			allowNull: true,
		},
		order_number: {
			type: Sequelize.STRING,
			allowNull: true,
		},
		arrives_date: {
			type: Sequelize.DATE,
			allowNull: true,
		},
		endorsement_date: {
			type: Sequelize.STRING,
			allowNull: true,
		},
		authorized_out_date: {
			type: Sequelize.STRING,
			allowNull: true,
		},
		approval_sent_date: {
			type: Sequelize.DATE,
			allowNull: true,
		},
		warehouse_exit_date: {
			type: Sequelize.DATE,
			allowNull: true,
		},
		procedure_end_date: {
			type: Sequelize.DATE,
			allowNull: true,
		},
		creation_date: {
			type: Sequelize.DATE,
			allowNull: true
		},
    	approval_date: {
			type: Sequelize.DATE,
			allowNull: true,
		},
    	transmition_date: {
			type: Sequelize.DATE,
			allowNull: true,
		},
		channel: {
			type: Sequelize.STRING,
			allowNull: true,
		},
    	merchant: {
			type: Sequelize.STRING,
			allowNull: true,
		},
		status: {
			type: Sequelize.STRING,
			allowNull: true
		},
		last_comment: {
			type: Sequelize.TEXT,
			allowNull: true,
		},
		type: {
			type: Sequelize.STRING,
			allowNull: true
		},
		liquidation_pay_date: {
			type: Sequelize.STRING,
			allowNull: true
		},
	});

	return Procedure;
};
