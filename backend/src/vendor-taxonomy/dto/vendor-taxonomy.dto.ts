import {
  IsString,
  IsOptional,
  IsArray,
  IsNumber,
  IsUUID,
  IsEnum,
  Min,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';
import { ContactMethod } from '@prisma/client';

// ==========================================
// SHOP
// ==========================================

export class CreateShopDto {
  @ApiProperty()
  @IsUUID()
  marketId: string;

  @ApiProperty()
  @IsUUID()
  laneId: string;

  @ApiProperty()
  @IsString()
  businessName: string;

  @ApiProperty()
  @IsString()
  shopNumber: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  bizRegNum?: string;

  @ApiProperty()
  @IsString()
  bizPhone: string;

  @ApiProperty({ enum: ContactMethod })
  @IsEnum(ContactMethod)
  preferredContact: ContactMethod;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  bizEmail?: string;
}

// ==========================================
// LEGACY SHOP CATALOGUE SELECTIONS
// ==========================================

export class JoinCategoriesDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsUUID('4', { each: true })
  categoryIds: string[];
}

export class JoinSubCategoriesDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsUUID('4', { each: true })
  subCategoryIds: string[];
}

// ==========================================
// INVENTORY - CREATE
// ==========================================

export class AddInventoryItemDto {
  @ApiProperty()
  @IsUUID()
  globalItemId: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  quantity: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiProperty()
  @IsString()
  make: string;

  @ApiProperty()
  @IsString()
  model: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;
}

// ==========================================
// INVENTORY - UPDATE
// ==========================================

export class UpdateInventoryItemDto {
  @ApiProperty({ required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  price?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  quantity?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  make?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  model?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;
}

// ==========================================
// SHOP LOCATION - UPDATE
// ==========================================

export class UpdateShopLocationDto {
  @ApiProperty()
  @IsUUID()
  marketId: string;

  @ApiProperty()
  @IsUUID()
  laneId: string;
}