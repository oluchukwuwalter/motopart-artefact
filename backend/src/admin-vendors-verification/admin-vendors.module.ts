import { Module } from '@nestjs/common';
import { AdminVendorsVerificationController } from './admin-vendors.controller';
import { AdminVendorsVerificationService } from './admin-vendors.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AdminVendorsVerificationController],
  providers: [AdminVendorsVerificationService],
})
export class AdminVendorsVerificationModule {}