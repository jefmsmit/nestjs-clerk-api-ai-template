import { Module } from '@nestjs/common';
import { UserRepo } from './user.repo';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UserService } from './user.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UserRepo, UserService],
  exports: [UserService, UserRepo, TypeOrmModule.forFeature([User])],
})
export class UserModule {}
