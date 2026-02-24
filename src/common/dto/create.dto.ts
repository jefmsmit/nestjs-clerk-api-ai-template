import { BaseEntity } from '../repository/BaseEntity';

export const defaultExcludes = ['id', 'createdAt', 'updatedAt'];

export type CreateDto<Entity extends BaseEntity> = Omit<
  Entity,
  'id' | 'createdAt' | 'updatedAt'
>;
export type UpdateDto<Entity extends BaseEntity> = Partial<CreateDto<Entity>>;
