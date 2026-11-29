import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module';
import { SpecialOrdersController } from './special-orders.controller';
import { SpecialOrdersService } from './special-orders.service';

@Module({
  imports: [StorageModule],
  controllers: [SpecialOrdersController],
  providers: [SpecialOrdersService],
  exports: [SpecialOrdersService],
})
export class SpecialOrdersModule {}