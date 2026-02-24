import { Seeder, SeederFactoryManager } from 'typeorm-extension';
import { DataSource } from 'typeorm';

export class MainSeeder implements Seeder {
  public run(
    _dataSource: DataSource,
    _factoryManager: SeederFactoryManager,
  ): Promise<void> {
    return Promise.resolve();
  }
}
