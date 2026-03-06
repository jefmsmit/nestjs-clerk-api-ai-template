import { UserService } from './user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { UserRepo } from './user.repo';
import { AppModule } from '../app.module';
import { UserModule } from './user.module';
import { generateEmail, generateId } from '../common/test-utils/test-data';

describe('UserService', () => {
  let moduleRef: TestingModule;
  let service: UserService;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [AppModule, UserModule],
      providers: [UserService, UserRepo],
    }).compile();

    service = moduleRef.get<UserService>(UserService);
  });

  afterAll(async () => {
    await moduleRef.close();
  });

  describe('read', () => {
    it('should return error if user does not exist', async () => {
      const id = generateId();
      const result = await service.read(id);

      expect(result.isErr()).toEqual(true);
    });

    it('should return the user if it exists', async () => {
      const externalId = generateId();
      const email = generateEmail();
      const lastName = generateId();
      const firstName = generateId();

      const createdUser = (
        await service.create({
          externalId,
          email,
          lastName,
          firstName,
        })
      )._unsafeUnwrap();

      const result = await service.read(createdUser.id);
      expect(result.isOk()).toEqual(true);
      const readUser = result._unsafeUnwrap();
      expect(readUser.externalId).toEqual(externalId);
      expect(readUser.firstName).toEqual(firstName);
      expect(readUser.lastName).toEqual(lastName);
    });
  });

  describe('createOrUpdateByExternalId', () => {
    it('should create a new user', async () => {
      const externalId = generateId();
      const email = generateEmail();
      const lastName = generateId();
      const firstName = generateId();

      const result = await service.createOrUpdateByExternalId(externalId, {
        externalId,
        email,
        lastName,
        firstName,
      });

      expect(result.isOk()).toEqual(true);
      const readUser = result._unsafeUnwrap();
      expect(readUser.externalId).toEqual(externalId);
      expect(readUser.firstName).toEqual(firstName);
      expect(readUser.lastName).toEqual(lastName);
    });

    it('should update an existing user', async () => {
      const externalId = generateId();
      const email = generateEmail();
      const lastName = generateId();
      const firstName = generateId();

      const createdUser = (
        await service.create({
          externalId,
          email,
          lastName,
          firstName,
        })
      )._unsafeUnwrap();

      const newLastName = generateId();
      const newFirstName = generateId();

      const result = await service.createOrUpdateByExternalId(externalId, {
        externalId,
        lastName: newLastName,
        firstName: newFirstName,
      });

      expect(result.isOk()).toEqual(true);
      const updatedUser = result._unsafeUnwrap();
      expect(updatedUser.id).toEqual(createdUser.id);
      expect(updatedUser.externalId).toEqual(externalId);
      expect(updatedUser.lastName).toEqual(newLastName);
      expect(updatedUser.firstName).toEqual(newFirstName);
    });
  });

  describe('list', () => {
    it('should return a Page with the correct shape', async () => {
      const result = await service.list({ page: 1, limit: 50 });
      expect(result.isOk()).toEqual(true);
      const page = result._unsafeUnwrap();
      expect(Array.isArray(page.items)).toBe(true);
      expect(page).toHaveProperty('totalItems');
      expect(page).toHaveProperty('currentPage', 1);
      expect(page).toHaveProperty('pageSize', 50);
    });

    it('should respect limit param', async () => {
      const result = await service.list({ page: 1, limit: 1 });
      expect(result.isOk()).toEqual(true);
      const page = result._unsafeUnwrap();
      expect(page.items.length).toBeLessThanOrEqual(1);
      expect(page.pageSize).toEqual(1);
    });

    it('should calculate totalPages correctly', async () => {
      const result = await service.list({ page: 1, limit: 3 });
      expect(result.isOk()).toEqual(true);
      const page = result._unsafeUnwrap();
      expect(page.totalPages).toEqual(
        Math.ceil(page.totalItems / page.pageSize),
      );
    });
  });

  describe('createOrUpdateByEmail', () => {
    it('should create a new user', async () => {
      const externalId = generateId();
      const email = generateEmail();
      const lastName = generateId();
      const firstName = generateId();

      const result = await service.createOrUpdateByEmail(email, {
        externalId,
        email,
        lastName,
        firstName,
      });

      expect(result.isOk()).toEqual(true);
      const readUser = result._unsafeUnwrap();
      expect(readUser.email).toEqual(email);
      expect(readUser.firstName).toEqual(firstName);
      expect(readUser.lastName).toEqual(lastName);
    });

    it('should update an existing user', async () => {
      const externalId = generateId();
      const email = generateEmail();
      const lastName = generateId();
      const firstName = generateId();

      const createdUser = (
        await service.create({
          externalId,
          email,
          lastName,
          firstName,
        })
      )._unsafeUnwrap();

      const newLastName = generateId();
      const newFirstName = generateId();

      const result = await service.createOrUpdateByEmail(email, {
        externalId,
        lastName: newLastName,
        firstName: newFirstName,
      });

      expect(result.isOk()).toEqual(true);
      const updatedUser = result._unsafeUnwrap();
      expect(updatedUser.id).toEqual(createdUser.id);
      expect(updatedUser.email).toEqual(email);
      expect(updatedUser.lastName).toEqual(newLastName);
      expect(updatedUser.firstName).toEqual(newFirstName);
    });
  });
});
