import { Module } from '@nestjs/common';

import { AdminSpecialOrdersController } from './admin-special-orders.controller';
import { AdminSpecialOrdersService } from './admin-special-orders.service';

@Module({
  controllers: [AdminSpecialOrdersController],
  providers: [AdminSpecialOrdersService],
  exports: [AdminSpecialOrdersService],
})
export class AdminSpecialOrdersModule {}