import { Injectable, Logger } from '@nestjs/common';
import { Command, Option } from 'nestjs-command';
import { ConnectionNames } from '../../../databases/connection-names';
import { DatabaseConnectionConfig } from '../../../environment/environment-types.interface';
import { SequelizeStorage, Umzug } from 'umzug';
import { ConfigService } from '@nestjs/config';
import { InjectConnection } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize';
import * as path from 'path'; // Use * as path import

@Injectable()
export class RollbackMigrationService {
  constructor(
    private logger: Logger,
    private config: ConfigService,
    @InjectConnection() private connection: Sequelize,
  ) {}

  @Command({
    command: 'migration:rollback',
    describe:
      'Roll back last migration or till the migration point provided as till',
  })
  public async rollbackMigration(
    connectionName: ConnectionNames = ConnectionNames.DefaultConnection,
    @Option({
      name: 'till',
      describe: 'Number of migrations to rollback',
      default: '',
      demandOption: false,
      type: 'string',
    })
    till?: number | undefined,
  ) {
    const connectionConfig =
      this.config.get<Record<ConnectionNames, DatabaseConnectionConfig>>(
        'databases',
      )[connectionName];

    let migrationPath = path.join(
      process.cwd(),
      'src',
      'databases',
      'migrations',
      '*.ts',
    );

    migrationPath = migrationPath.replace(/\\/g, '/'); // For Windows compatibility

    const umzug = new Umzug({
      migrations: {
        glob: migrationPath,
        resolve: ({ name, path: migrationFilePath, context }) => {
          return {
            name,
            up: async () =>
              import(migrationFilePath).then(
                (migration) => migration.up(context, Sequelize), // Fixed: use Sequelize class
              ),
            down: async () =>
              import(migrationFilePath).then(
                (migration) => migration.down(context, Sequelize), // Fixed: use Sequelize class
              ),
          };
        },
      },
      context: this.connection.getQueryInterface(),
      storage: new SequelizeStorage({ sequelize: this.connection }),
      logger: this.logger as any,
    });

    try {
      const result = await umzug.down({
        step: typeof till === 'number' ? till : 1,
      });
      if (result.length === 0) {
        console.log('No migrations to rollback.');
      } else {
        console.log('Rolled back migrations:');
        result.forEach((mig) => console.log(`- ${mig.name}`));
      }
      return result;
    } catch (error) {
      console.error('Rollback failed:', error);
      throw error;
    }
  }
}
