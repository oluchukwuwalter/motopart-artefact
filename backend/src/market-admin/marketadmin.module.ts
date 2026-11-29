import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module'; 
import { MarketAdminController } from './marketadmin.controller';
import { MarketAdminService } from './marketadmin.service';
import { EmailService } from 'src/common/email.service';

@Module({
  imports: [PrismaModule], 
  controllers: [MarketAdminController],
  providers: [MarketAdminService, EmailService],
})
export class MarketAdminModule {}