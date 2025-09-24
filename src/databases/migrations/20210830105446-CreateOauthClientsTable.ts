'use strict';

import { QueryInterface, Sequelize } from 'sequelize';
import { DataType } from 'sequelize-typescript';

module.exports = {
  up: async (queryInterface: QueryInterface, Sequelize: Sequelize) => {
    await queryInterface.createTable('oauth_clients', {
      id: {
        type: DataType.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.Sequelize.literal('gen_random_uuid()'), // PostgreSQL UUID function
      },
      name: { type: DataType.STRING, allowNull: false },
      secret: { type: DataType.STRING(100), allowNull: false },
      is_revoked: {
        type: DataType.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      grant_type: { type: DataType.STRING, allowNull: false },
      created_at: {
        type: DataType.DATE,
        allowNull: false,
        defaultValue: Sequelize.Sequelize.literal('CURRENT_TIMESTAMP'), // Removed ()
      },
      updated_at: {
        type: DataType.DATE,
        allowNull: false,
        defaultValue: Sequelize.Sequelize.literal('CURRENT_TIMESTAMP'), // Removed ()
      },
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable('oauth_clients');
  },
};
