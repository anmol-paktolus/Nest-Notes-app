// Migration 5: OAuth Authorization Challenges Table
'use strict';

import { QueryInterface, Sequelize } from 'sequelize';
import { DataType } from 'sequelize-typescript';

module.exports = {
  up: async (queryInterface: QueryInterface, Sequelize: Sequelize) => {
    await queryInterface.createTable('oauth_authorization_challenges', {
      id: {
        type: DataType.UUID,
        defaultValue: Sequelize.Sequelize.literal('gen_random_uuid()'), // PostgreSQL UUID function
        allowNull: false,
        primaryKey: true,
      },
      user_id: {
        type: DataType.BIGINT, // Removed .UNSIGNED (not supported in PostgreSQL)
        allowNull: false,
      },
      client_id: { type: DataType.UUID, allowNull: false },
      challenge: { type: DataType.TEXT, allowNull: false },
      algorithm: { type: DataType.STRING, allowNull: false },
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

    await queryInterface.addConstraint('oauth_authorization_challenges', {
      type: 'foreign key',
      references: { field: 'id', table: 'users' },
      fields: ['user_id'],
      name: 'fk_oauth_authorization_challenges_user_id', // Better constraint name
      onDelete: 'CASCADE',
      onUpdate: 'NO ACTION',
    });

    await queryInterface.addConstraint('oauth_authorization_challenges', {
      type: 'foreign key',
      references: { field: 'id', table: 'oauth_clients' },
      fields: ['client_id'],
      name: 'fk_oauth_authorization_challenges_client_id', // Better constraint name
      onDelete: 'CASCADE',
      onUpdate: 'NO ACTION',
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable('oauth_authorization_challenges');
  },
};
