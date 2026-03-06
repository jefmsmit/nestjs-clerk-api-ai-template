import {
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Controller, Get, NotFoundException, Query } from '@nestjs/common';
import { UserService } from './user.service';
import { User } from './user.entity';
import { UserDto } from './user.dto';
import { CurrentUser } from '../decorators/current-user.decorator';
import { PaginationParams } from '../common/pagination/pagination-params.dto';
import { PageDto } from '../common/pagination/page.dto';

@ApiBearerAuth()
@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @ApiOperation({ summary: 'List users (paginated)' })
  @ApiOkResponse({ description: 'Paginated list of users', type: PageDto })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @Get()
  async listUsers(
    @Query() params: PaginationParams,
  ): Promise<PageDto<UserDto>> {
    const result = await this.userService.list(params);
    if (result.isErr()) {
      throw new Error('Unexpected error listing users');
    }
    return new PageDto(result.value, (u) => new UserDto(u as User));
  }

  @ApiOperation({ summary: 'Get the current user' })
  @ApiOkResponse({ description: 'The current user', type: UserDto })
  @ApiNotFoundResponse()
  @ApiBearerAuth()
  @Get('/current')
  async getUserOwnedGames(@CurrentUser() currentUser: User): Promise<UserDto> {
    const result = await this.userService.getByEmail(currentUser.email);

    if (result.isErr()) {
      throw new NotFoundException(result.error);
    }

    return new UserDto(result.value);
  }
}
