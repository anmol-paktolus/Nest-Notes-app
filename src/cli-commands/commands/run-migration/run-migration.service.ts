import { Injectable, Logger } from '@nestjs/common';
import { Command } from 'nestjs-command';
import { ConnectionNames } from '../../../databases/connection-names';
import { DatabaseConnectionConfig } from '../../../environment/environment-types.interface';
import { MigrationMeta, SequelizeStorage, Umzug } from 'umzug';
import { ConfigService } from '@nestjs/config';
import { InjectConnection } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize';
import * as path from 'path';

@Injectable()
export class RunMigrationService {
  constructor(
    private logger: Logger,
    private config: ConfigService,
    @InjectConnection() private connection: Sequelize,
  ) {}

  @Command({
    command: 'migration:run',
    describe: 'Runs all pending migrations',
  })
  public async runMigration(
    connectionName: ConnectionNames = ConnectionNames.DefaultConnection,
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
    console.log('Using migration path: ', migrationPath);

    const umzug = new Umzug({
      migrations: {
        glob: migrationPath,
        resolve: ({ name, path: p, context }) => {
          // const migration = (require as any)(path);
          console.log('Importing migration file: ', p);
          return {
            name,
            up: async () =>
              import(p).then((migration) =>
                migration.up(context, this.connection.Sequelize),
              ),
            down: async () =>
              import(p).then((migration) =>
                migration.down(context, this.connection.Sequelize),
              ),
          };
        },
      },
      context: this.connection.getQueryInterface(),
      storage: new SequelizeStorage({ sequelize: this.connection }),
      logger: this.logger as any,
    });
    try {
      const migrationMeta: MigrationMeta[] = await umzug.up();
      if (migrationMeta.length === 0) {
        console.log('No migrations were applied, database is up to date.');
      } else {
        console.log('Applied migrations:');
        migrationMeta.forEach((mig) => console.log(mig.name));
      }
    } catch (error) {
      console.error('Migration failed: ', error);
    }
  }
}
