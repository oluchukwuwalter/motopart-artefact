import {
  IsString,
  IsOptional,
  IsArray,
  IsUrl,
  IsDateString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateVendorProfileDto {
  // ============================================================
  // PERSONAL INFORMATION
  // ============================================================

  @ApiProperty({
    required: false,
    description: 'Vendor first name',
  })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({
    required: false,
    description: 'Vendor other/middle names',
  })
  @IsString()
  @IsOptional()
  otherNames?: string;

  @ApiProperty({
    required: false,
    description: 'Vendor last name',
  })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty({
    required: false,
    description: 'Vendor personal phone number',
  })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({
    required: false,
    description: 'Vendor date of birth in ISO date format',
    example: '1980-01-15',
  })
  @IsDateString()
  @IsOptional()
  dob?: string;

  @ApiProperty({
    required: false,
    description: 'Vendor residential/home address',
  })
  @IsString()
  @IsOptional()
  homeAddress?: string;

  @ApiProperty({
    required: false,
    description: 'Vendor state of residence',
  })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiProperty({
    required: false,
    description: 'Vendor local government area',
  })
  @IsString()
  @IsOptional()
  lga?: string;

  @ApiProperty({
    required: false,
    description: 'Vendor profile image URL',
  })
  @IsUrl()
  @IsOptional()
  profileImage?: string;

  // ============================================================
  // SHOP / BUSINESS INFORMATION
  // ============================================================
}

export class UpdateShopDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  businessName?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  shopNumber?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  bizPhone?: string;

  @ApiProperty({ required: false, type: [String] })
  @IsArray()
  @IsOptional()
  galleryImages?: string[];
}