import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../common/repository/BaseEntity';

@Entity({ name: 'users' })
export class User extends BaseEntity {
  @Column({ name: 'email' })
  email: string;

  @Column({ name: 'first_name' })
  firstName: string;

  @Column({ name: 'last_name' })
  lastName: string;

  @Column({ name: 'external_id', nullable: true })
  externalId: string;

}
