import { Module } from '@nestjs/common';
import { UserRepo } from './user.repo';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UserService } from './user.service';
import { UserController } from './user.controller';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UserRepo, UserService],
  exports: [UserService, UserRepo, TypeOrmModule.forFeature([User])],
  controllers: [UserController],
})
export class UserModule {}
