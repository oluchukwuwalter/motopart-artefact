import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { FeaturedController } from './featured.controller';
import { FeaturedService } from './featured.service';

@Module({
  imports: [PrismaModule],
  controllers: [FeaturedController],
  providers: [FeaturedService],
})
export class FeaturedModule {}