import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateMarketAdminDto {
  @ApiProperty({ description: 'The email address of the new market admin', example: 'admin@market.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'The password for the new account', example: 'SecurePass2026!' })
  @IsString()
  @MinLength(8)
  password: string;
}