'use strict';

import { QueryInterface, Sequelize } from 'sequelize';
import { DataType } from 'sequelize-typescript';

module.exports = {
  up: async (queryInterface: QueryInterface, Sequelize: Sequelize) => {
    await queryInterface.createTable('oauth_refresh_tokens', {
      id: { type: DataType.STRING(100), primaryKey: true, allowNull: false },
      expires_at: { type: DataType.DATE, allowNull: true, defaultValue: null },
      access_token_id: {
        type: DataType.STRING(100), // Made length explicit to match oauth_access_tokens.id
        allowNull: false,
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

    await queryInterface.addConstraint('oauth_refresh_tokens', {
      type: 'foreign key',
      name: 'fk_oauth_refresh_tokens_access_token_id', // Added explicit constraint name
      references: { table: 'oauth_access_tokens', field: 'id' },
      fields: ['access_token_id'],
      onDelete: 'CASCADE',
      onUpdate: 'NO ACTION',
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable('oauth_refresh_tokens');
  },
};
