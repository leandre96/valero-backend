'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Procedures', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      external_id: {
        type: Sequelize.STRING
      },
      procedure_number: {
        type: Sequelize.STRING
      },
      order_number: {
        type: Sequelize.STRING
      },
      arrives_date: {
        type: Sequelize.DATE
      },
      approval_date: {
        type: Sequelize.DATE
      },
      transmition_date: {
        type: Sequelize.DATE
      },
      channel: {
        type: Sequelize.STRING
      },
      merchant: {
        type: Sequelize.STRING
      },
      last_comment: {
        type: Sequelize.STRING
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Procedures');
  }
};