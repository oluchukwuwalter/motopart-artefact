import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateSpecialOrderDto {
  @ApiProperty({
    example: 'Toyota Corolla Front Bumper',
  })
  @IsString()
  @IsNotEmpty()
  partName: string;

  @ApiPropertyOptional({
    example: '52119-0R040',
  })
  @IsOptional()
  @IsString()
  partNumber?: string;

  @ApiProperty({
    example: 'Front bumper required for Toyota Corolla. Prefer genuine OEM or high-quality equivalent.',
  })
  @IsString()
  @IsNotEmpty()
  partDescription: string;

  @ApiProperty({
    example: 1,
    default: 1,
  })
  @IsInt()
  @Min(1)
  @Max(1000)
  quantity: number;

  @ApiProperty({
    example: 'Toyota Corolla',
  })
  @IsString()
  @IsNotEmpty()
  vehicleName: string;

  @ApiProperty({
    example: 'Toyota',
  })
  @IsString()
  @IsNotEmpty()
  vehicleMake: string;

  @ApiProperty({
    example: 'Corolla',
  })
  @IsString()
  @IsNotEmpty()
  vehicleModel: string;

  @ApiProperty({
    example: 2018,
  })
  @IsInt()
  @Min(1900)
  @Max(2100)
  vehicleYear: number;

  @ApiProperty({
    example: 'JTDBU4EE9B9123456',
  })
  @IsString()
  @IsNotEmpty()
  chassisNumber: string;

  @ApiProperty({
    example:
      'Customer needs the original colour if available. Please confirm compatibility before procurement.',
  })
  @IsString()
  @IsNotEmpty()
  faultDescription: string;

  @ApiPropertyOptional({
    example:
      'Customer is also interested in knowing whether an original OEM part is available.',
  })
  @IsOptional()
  @IsString()
  additionalInformation?: string;
}