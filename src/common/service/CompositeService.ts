import { BaseService } from './BaseService';
import { NotFoundError } from '../errors/NotFoundError';
import { errAsync, okAsync, Result } from 'neverthrow';
import { BaseEntity } from '../repository/BaseEntity';

export abstract class CompositeService {
  async checkForNotFound<E extends BaseEntity>(
    service: BaseService<E>,
    id: string,
    foundCallback: (entity: E) => E,
  ): Promise<Result<E, NotFoundError>> {
    const result = await service.read(id);

    if (result.isErr()) {
      return errAsync(new NotFoundError());
    }

    return okAsync(foundCallback(result.value));
  }
}
