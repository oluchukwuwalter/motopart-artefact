import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';
import { VendorOnboardingController } from './vendor-taxonomy.controller';
import { VendorOnboardingService } from './vendor-taxonomy.service';

@Module({
  imports: [PrismaModule],
  controllers: [VendorOnboardingController],
  providers: [VendorOnboardingService],
})
export class VendorOnboardingModule {}