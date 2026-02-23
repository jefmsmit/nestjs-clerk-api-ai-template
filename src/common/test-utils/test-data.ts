import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../../app.module';
import { v4 as uuid } from 'uuid';
import { User } from '../../user/user.entity';
import { UserService } from '../../user/user.service';
import { UserModule } from '../../user/user.module';

let cachedModuleRef: TestingModule;
let cachedUserService: UserService;

const getModuleRef = async () => {
  if (!cachedModuleRef) {
    cachedModuleRef = await Test.createTestingModule({
      providers: [
        UserService,
      ],
      imports: [
        AppModule,
        UserModule,
      ],
    }).compile();
  }

  return cachedModuleRef;
};

const getUserService = async (): Promise<UserService> => {
  if (!cachedUserService) {
    const moduleRef = await getModuleRef();
    cachedUserService = moduleRef.get<UserService>(UserService);
  }

  return cachedUserService;
};

export const generateId = (): string => {
  return uuid();
};

export const generateEmail = (): string => {
  return `${generateId()}@test.com`;
};

export const getTestUser = async (): Promise<User> => {
  const userService = await getUserService();
  const result = await userService.getByEmail('test@test.com');
  return result._unsafeUnwrap();
};

