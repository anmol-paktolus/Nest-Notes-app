'use strict';

import { QueryInterface, Sequelize } from 'sequelize';
import { DataType } from 'sequelize-typescript';

module.exports = {
  up: async (queryInterface: QueryInterface, Sequelize: Sequelize) => {
    await queryInterface.createTable('oauth_access_tokens', {
      id: { type: DataType.STRING(100), primaryKey: true, allowNull: false },
      expires_at: { type: DataType.DATE, allowNull: true, defaultValue: null },
      client_id: { type: DataType.UUID, allowNull: false },
      user_id: {
        type: DataType.BIGINT, // Removed .UNSIGNED (not supported in PostgreSQL)
        allowNull: true,
        defaultValue: null,
      },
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

    // Add foreign key constraints
    await queryInterface.addConstraint('oauth_access_tokens', {
      type: 'foreign key',
      name: 'fk_oauth_access_tokens_client_id', // Added explicit constraint name
      references: { table: 'oauth_clients', field: 'id' },
      fields: ['client_id'],
      onDelete: 'CASCADE',
      onUpdate: 'NO ACTION',
    });

    await queryInterface.addConstraint('oauth_access_tokens', {
      type: 'foreign key',
      name: 'fk_oauth_access_tokens_user_id', // Added explicit constraint name
      references: { table: 'users', field: 'id' },
      fields: ['user_id'],
      onDelete: 'CASCADE',
      onUpdate: 'NO ACTION',
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable('oauth_access_tokens');
  },
};
