import 'reflect-metadata';
import { DataSource, DataSourceOptions } from 'typeorm';
import { runSeeders, SeederOptions } from 'typeorm-extension';
import { MainSeeder } from './main.seeder';
import { AppDataSourceOptions } from '../config/typeorm.config';
import { UserSeeder } from './user.seeder';

const dataSourceOptions: DataSourceOptions & SeederOptions = {
  ...AppDataSourceOptions,
  seeds: [MainSeeder, UserSeeder],
};

const dataSource = new DataSource(dataSourceOptions);

void dataSource.initialize().then(async () => {
  await dataSource.synchronize(true);
  await runSeeders(dataSource);
  process.exit();
});
