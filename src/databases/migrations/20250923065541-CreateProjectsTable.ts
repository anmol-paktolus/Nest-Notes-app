'use strict';

import { QueryInterface, Sequelize } from 'sequelize';
import { DataType } from 'sequelize-typescript';

module.exports = {
  up: async (queryInterface: QueryInterface, Sequelize: Sequelize) => {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */
    await queryInterface.createTable('projects', {
      id: {
        type: DataType.BIGINT,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      project_name: { type: DataType.STRING, allowNull: false, unique: true },
      project_description: {
        type: DataType.STRING,
        allowNull: true,
        defaultValue: null,
      },
      is_vendor_project: {
        type: DataType.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      status: {
        type: DataType.ENUM('active', 'inactive', 'deleted'),
        allowNull: false,
        defaultValue: 'active',
      },
      created_at: {
        type: DataType.DATE,
        allowNull: false,
        defaultValue: Sequelize.Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: DataType.DATE,
        allowNull: false,
        defaultValue: Sequelize.Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      deleted_at: { type: DataType.DATE, allowNull: true, defaultValue: null },
    });
  },

  down: async (queryInterface: QueryInterface) => {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.dropTable('projects');
  },
};
