import { Injectable } from '@nestjs/common';
import { errAsync, okAsync, Result } from 'neverthrow';
import { InvalidUpdateError } from '../common/errors/InvalidUpdateError';
import { BaseService } from '../common/service/BaseService';
import { User } from './user.entity';
import { NotFoundError } from '../common/errors/NotFoundError';
import { type CreateEntity } from '../common/repository/BaseEntity';
import { UserRepo } from './user.repo';
import { Propagation, Transactional } from 'typeorm-transactional';

@Injectable()
export class UserService extends BaseService<User> {
  constructor(protected readonly repo: UserRepo) {
    super(repo);
  }

  @Transactional()
  async createOrUpdateByExternalId(
    externalId: string,
    data: CreateEntity<User>,
  ): Promise<Result<User, NotFoundError | InvalidUpdateError>> {
    const result = await this.repo.findByExternalId(externalId);

    if (result) {
      return await this.update(result.id, { ...result, ...data });
    } else {
      return await this.create({ ...data, externalId });
    }
  }

  @Transactional()
  async createOrUpdateByEmail(
    email: string,
    data: CreateEntity<User>,
  ): Promise<Result<User, NotFoundError | InvalidUpdateError>> {
    const result = await this.repo.findByEmail(email);

    if (result) {
      return await this.update(result.id, { ...result, ...data });
    } else {
      return await this.create({ ...data, email });
    }
  }

  @Transactional({ propagation: Propagation.SUPPORTS })
  async getByEmail(email: string): Promise<Result<User, NotFoundError>> {
    const result = await this.repo.findByEmail(email);

    if (result) {
      return okAsync(result);
    } else {
      return errAsync(new NotFoundError());
    }
  }
}
