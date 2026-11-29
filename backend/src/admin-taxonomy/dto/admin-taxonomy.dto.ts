import {
  IsString,
  IsOptional,
  IsNotEmpty,
  MaxLength,
  IsIn,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// --- MARKETS ---


export const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
  "FCT",
] as const;

export class CreateMarketDto {
  @ApiProperty({ example: 'Trade Fair Auto Hub', description: 'The name of the physical market' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({
  example: 'Lagos',
  description: 'Nigerian state where the market is located',
  enum: NIGERIAN_STATES,
})
@IsString()
@IsNotEmpty()
@IsIn(NIGERIAN_STATES)
state: string;

  @ApiProperty({ example: 'Badagry Expressway, Trade Fair Complex', description: 'Full street address' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiPropertyOptional({ example: 'The largest central distribution market...', description: 'Optional description of the market' })
  @IsOptional()
  @IsString()
  description?: string;
}

// --- LANES ---

export class CreateLaneDto {
  // Note: marketId is deliberately NOT here. It will be extracted from the URL parameter for safety and clean REST design.

  @ApiProperty({ example: 'Asian Parts Line (Block B)', description: 'The specific lane or block name' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ example: 'Dedicated lane for Toyota, Honda...', description: 'Optional description of what is sold in this lane' })
  @IsOptional()
  @IsString()
  description?: string;
}

// --- CATEGORIES ---

export class CreateCategoryDto {
  @ApiProperty({ example: 'Engine & Drivetrain', description: 'Main category of parts' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ example: 'Core engine components, transmissions...', description: 'Optional description' })
  @IsOptional()
  @IsString()
  description?: string;
}

// --- SUB-CATEGORIES ---

export class CreateSubCategoryDto {
  @ApiProperty({ example: 'Ignition Systems', description: 'Sub-category of parts' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ example: 'Spark plugs, ignition coils, and cables.', description: 'Optional description' })
  @IsOptional()
  @IsString()
  description?: string;
}

// --- GLOBAL ITEMS (THE ACTUAL CATALOG PARTS) ---

export class CreateGlobalItemDto {
  @ApiProperty({ example: 'Bosch Iridium Spark Plug', description: 'Standardized name of the part' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ example: 'High-performance laser iridium spark plug.', description: 'Details about the part' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'BCH-IR-992', description: 'Official manufacturer part number if applicable' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  partNumber?: string;
}