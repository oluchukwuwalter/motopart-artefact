import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CheckoutDto {
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  deliveryName: string;

  @IsString()
  @MinLength(7)
  @MaxLength(20)
  deliveryPhone: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  deliveryEmail?: string;

  @IsString()
  @MinLength(5)
  @MaxLength(1000)
  deliveryAddress: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  deliveryCity?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  deliveryState?: string;
}