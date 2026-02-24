import { MigrationInterface, QueryRunner, Table, TableColumn } from 'typeorm';
import { standardColumns } from '../migration.helpers';

export class CreateUsersTable1736306494035 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          ...standardColumns,
          new TableColumn({
            name: 'email',
            type: 'varchar',
            isNullable: false,
          }),
          new TableColumn({
            name: 'first_name',
            type: 'varchar',
            isNullable: true,
          }),
          new TableColumn({
            name: 'last_name',
            type: 'varchar',
            isNullable: true,
          }),
          new TableColumn({
            name: 'external_id',
            type: 'varchar',
            isNullable: true,
          }),
        ],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('users');
  }
}
