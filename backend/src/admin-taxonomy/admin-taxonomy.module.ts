import { Module } from '@nestjs/common';

import { AdminTaxonomyController } from './admin-taxonomy.controller';
import { AdminTaxonomyService } from './admin-taxonomy.service';

import { PrismaModule } from '../prisma/prisma.module';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [PrismaModule, StorageModule],
  controllers: [AdminTaxonomyController],
  providers: [AdminTaxonomyService],
  exports: [AdminTaxonomyService],
})
export class AdminTaxonomyModule {}