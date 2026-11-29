import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { GeneralTaxonomyService } from './general-taxonomy.service';
import { GeneralTaxonomyController } from './general-taxonomy.controller';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'your_jwt_secret_key_here_min_32_chars',
        signOptions: { 
          expiresIn: parseInt(configService.get<string>('JWT_EXPIRATION') || '604800000') 
        },
      }),
    }),
  ],

  providers: [GeneralTaxonomyService, PrismaService],
  controllers: [GeneralTaxonomyController],
  exports: [GeneralTaxonomyService],
})
export class GeneralTaxonomyModule {}