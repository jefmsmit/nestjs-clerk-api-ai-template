import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { UserDto } from '../../src/user/user.dto';
import { UserModule } from '../../src/user/user.module';

describe('User Endpoints (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule, UserModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /users', () => {
    let userToken: string;

    beforeEach(() => {
      userToken = process.env.TEST_USER_JWT || '';
    });

    it('should return 403 with no auth token', () =>
      request(app.getHttpServer()).get('/users').expect(403));

    it('should return 403 with invalid auth token', () =>
      request(app.getHttpServer())
        .get('/users')
        .auth(userToken + 'asdf', { type: 'bearer' })
        .expect(403));

    it('should return 200 with correct page shape', () =>
      request(app.getHttpServer())
        .get('/users')
        .query({ page: 1, limit: 10 })
        .auth(userToken, { type: 'bearer' })
        .expect(200)
        .then(({ body }: { body: { items: unknown[] } }) => {
          expect(body).toHaveProperty('items');
          expect(body).toHaveProperty('totalItems');
          expect(body).toHaveProperty('totalPages');
          expect(body).toHaveProperty('currentPage', 1);
          expect(body).toHaveProperty('pageSize', 10);
          expect(Array.isArray(body.items)).toBe(true);
        }));

    it('should apply defaults when no params supplied', () =>
      request(app.getHttpServer())
        .get('/users')
        .auth(userToken, { type: 'bearer' })
        .expect(200)
        .then(({ body }) => {
          expect(body).toHaveProperty('currentPage', 1);
          expect(body).toHaveProperty('pageSize', 20);
        }));

    it('should return 400 when limit exceeds 100', () =>
      request(app.getHttpServer())
        .get('/users')
        .query({ limit: 101 })
        .auth(userToken, { type: 'bearer' })
        .expect(400));

    it('should return 400 when page is less than 1', () =>
      request(app.getHttpServer())
        .get('/users')
        .query({ page: 0 })
        .auth(userToken, { type: 'bearer' })
        .expect(400));

    it('should return items with correct UserDto shape', () =>
      request(app.getHttpServer())
        .get('/users')
        .auth(userToken, { type: 'bearer' })
        .expect(200)
        .then(({ body }: { body: { items: UserDto[] } }) => {
          if (body.items.length > 0) {
            expect(body.items[0]).toHaveProperty('id');
            expect(body.items[0]).toHaveProperty('email');
            expect(body.items[0]).toHaveProperty('createdAt');
            expect(body.items[0]).toHaveProperty('updatedAt');
          }
        }));
  });

  describe('GET /users/current', () => {
    let userToken: string;

    beforeEach(() => {
      userToken = process.env.TEST_USER_JWT || '';
    });

    it('should return a 403 with no auth token', async () => {
      return request(app.getHttpServer())
        .get('/users/current')
        .set('Accept', 'application/json')
        .expect(403);
    });

    it('should return a 403 with invalid auth token', async () => {
      return request(app.getHttpServer())
        .get('/users/current')
        .set('Accept', 'application/json')
        .auth(userToken + 'asdf', { type: 'bearer' })
        .expect(403);
    });

    it('should return a 200 with the current user', async () => {
      return request(app.getHttpServer())
        .get('/users/current')
        .set('Accept', 'application/json')
        .auth(userToken, { type: 'bearer' })
        .expect(200)
        .then((response) => {
          const user = response.body as UserDto[];

          // Verify the structure of the returned user
          expect(user).toHaveProperty('id');
          expect(user).toHaveProperty('email');
          expect(user).toHaveProperty('externalId');
        });
    });
  });
});
