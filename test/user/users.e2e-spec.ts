import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { initializeTransactionalContext } from 'typeorm-transactional';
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
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /users/current', () => {
    let userToken: string;

    beforeEach(async () => {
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
