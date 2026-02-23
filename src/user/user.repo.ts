import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';

@Injectable()
export class UserRepo extends Repository<User> {
  constructor(
    @InjectRepository(User) private baseRepository: Repository<User>,
  ) {
    super(
      baseRepository.target,
      baseRepository.manager,
      baseRepository.queryRunner,
    );
  }

  async findByExternalId(externalId: string): Promise<User | null> {
    return await this.baseRepository.findOneBy({ externalId });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.baseRepository.findOneBy({ email });
  }
}
