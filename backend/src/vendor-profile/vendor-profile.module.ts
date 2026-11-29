import { Module } from '@nestjs/common';
import { VendorProfileController } from './vendor-profile.controller';
import { VendorProfileService } from './vendor-profile.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [VendorProfileController],
  providers: [VendorProfileService],
})
export class VendorProfileModule {}