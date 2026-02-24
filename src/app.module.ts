import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './user/user.module';
import { CommonModule } from './common/common.module';
import { UserService } from './user/user.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as process from 'node:process';
import { DataSource } from 'typeorm';
import { UserRepo } from './user/user.repo';
import { addTransactionalDataSource } from 'typeorm-transactional';
import { ClerkClientProvider } from './providers/clerk-client.provider';
import { APP_GUARD } from '@nestjs/core';
import { ClerkAuthGuard } from './auth/clerk-auth.guard';

let cachedDataSource: DataSource;

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRootAsync({
      useFactory() {
        return {
          type: 'postgres',
          host: process.env['DATABASE_HOST'],
          port: parseInt(process.env['DATABASE_PORT'] || '5432'),
          username: process.env['DATABASE_USER'],
          password: process.env['DATABASE_PASSWORD'],
          database: process.env['DATABASE_NAME'],
          entities: [`${__dirname}/**/*.entity{.ts,.js}`],
        };
      },
      dataSourceFactory(options) {
        if (!options) {
          throw new Error('Invalid options passed');
        }

        if (!cachedDataSource) {
          cachedDataSource = new DataSource(options);
          addTransactionalDataSource(cachedDataSource);
        }

        return Promise.resolve(cachedDataSource);
      },
    }),
    UserModule,
    CommonModule,
  ],
  controllers: [AppController],
  providers: [
    ClerkClientProvider,
    {
      provide: APP_GUARD,
      useClass: ClerkAuthGuard,
    },
    AppService,
    UserRepo,
    UserService,
  ],
})
export class AppModule {
  constructor(private dataSource: DataSource) {}
}
