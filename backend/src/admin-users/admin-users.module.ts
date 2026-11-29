import { Module } from '@nestjs/common';

import { AdminUsersController } from './admin-users.controller';
import { AdminUsersService } from './admin-users.service';

import { PrismaModule } from '../prisma/prisma.module';
import { EmailService } from '../common/email.service';

@Module({
  imports: [PrismaModule],
  controllers: [AdminUsersController],
  providers: [
    AdminUsersService,
    EmailService,
  ],
  exports: [AdminUsersService],
})
export class AdminUsersModule {}