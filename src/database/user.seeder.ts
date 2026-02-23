import { DataSource } from 'typeorm';
import { Seeder, SeederFactoryManager } from 'typeorm-extension';
import { User } from '../user/user.entity';

export class UserSeeder implements Seeder {
  public async run(
    dataSource: DataSource,
    _factoryManager: SeederFactoryManager,
  ): Promise<any> {
    const userRepo = dataSource.getRepository(User);
    await userRepo.save({
      externalId: 'user_2t5ppOARXa18Q8mtROBa4KfqC3G', //This comes from the clerk console as the user id
      email: 'test@test.com',
      firstName: 'test',
      lastName: 'test',
    });
  }
}
