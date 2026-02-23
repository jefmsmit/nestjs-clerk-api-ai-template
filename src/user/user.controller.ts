import {
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  Controller,
  Get,
  NotFoundException,
} from '@nestjs/common';
import { UserService } from './user.service';
import { User } from './user.entity';
import { UserDto } from './user.dto';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiBearerAuth()
@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @ApiOperation({ summary: 'Get the current user' })
  @ApiOkResponse({ description: 'The current user', type: UserDto })
  @ApiNotFoundResponse()
  @ApiBearerAuth()
  @Get('/current')
  async getUserOwnedGames(
    @CurrentUser() currentUser: User,
  ): Promise<UserDto> {
    const result = await this.userService.getByEmail(currentUser.email)

    if (result.isErr()) {
      throw new NotFoundException(result.error);
    }

    return new UserDto(result.value);
  }

}
