import { errAsync, okAsync, Result } from 'neverthrow';
import { NotFoundError } from '../errors/NotFoundError';
import { AlreadyExistsError } from '../errors/AlreadyExistsError';
import {
  type BaseEntity,
  type CreateEntity,
  type UpdateEntity,
} from '../repository/BaseEntity';
import { Repository } from 'typeorm';
import { InvalidUpdateError } from '../errors/InvalidUpdateError';
import { Propagation, Transactional } from 'typeorm-transactional';
import { Page } from '../pagination/page.type';
import { PaginationParams } from '../pagination/pagination-params.dto';

export abstract class BaseService<Entity extends BaseEntity> {
  protected constructor(protected readonly repo: Repository<Entity>) {}

  @Transactional({ propagation: Propagation.SUPPORTS })
  async read(id: string): Promise<Result<Entity, NotFoundError>> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const entity = await this.repo.findOneBy({ id: id } as any);

    if (entity) {
      return okAsync(entity);
    }

    return errAsync(new NotFoundError());
  }

  @Transactional()
  async create(
    data: CreateEntity<Entity>,
  ): Promise<Result<Entity, AlreadyExistsError>> {
    const createdEntity = this.repo.create(data);
    const result = await this.repo.save(createdEntity);

    if (result) {
      const readResult = await this.read(result.id);
      if (readResult.isErr()) {
        throw readResult.error;
      }

      return okAsync(readResult.value);
    }

    return errAsync(new AlreadyExistsError());
  }

  @Transactional()
  async update(
    id: string,
    data: UpdateEntity<Entity>,
  ): Promise<Result<Entity, NotFoundError | InvalidUpdateError>> {
    const entityResult = await this.read(id);

    if (entityResult.isErr()) {
      return errAsync(entityResult.error);
    }

    await this.repo.save({ ...entityResult.value, ...data });
    return await this.read(id);
  }

  @Transactional({ propagation: Propagation.SUPPORTS })
  async list(params: PaginationParams): Promise<Result<Page<Entity>, never>> {
    const { page, limit } = params;
    const [items, totalItems] = await this.repo.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
    });
    return okAsync({
      items,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
      pageSize: limit,
    });
  }
}
