import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport'; 
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { EmailService } from '../common/email.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { GoogleStrategy } from './strategies/google.strategy';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const expiration = configService.get<string>('JWT_EXPIRATION') || '7d';

        return {
          secret: configService.get<string>('JWT_SECRET') || 'your_jwt_secret_key_here_min_32_chars',
          signOptions: { 
            expiresIn: (isNaN(Number(expiration)) ? expiration : parseInt(expiration, 10)) as any
          },
        };
      },
    }),
  ],
  //use Google Authentication option
  providers: [AuthService, EmailService, PrismaService, JwtStrategy, GoogleStrategy],

  //disable Googlr Authentication option
  //providers: [AuthService, EmailService, PrismaService, JwtStrategy],
  controllers: [AuthController],
  exports: [AuthService, JwtModule, PassportModule], 
})
export class AuthModule {}