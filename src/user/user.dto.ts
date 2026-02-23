import { BaseDto } from '../common/dto/base.dto';
import { User } from './user.entity';
import { ApiProperty } from '@nestjs/swagger';

export class UserDto extends BaseDto {
  constructor(user: User) {
    super(user);
    this.email = user.email;
    this.firstName = user.firstName;
    this.lastName = user.lastName;
    this.externalId = user.externalId;
  }

  @ApiProperty()
  email: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty()
  externalId: string;
}
