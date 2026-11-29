import { ApiProperty } from '@nestjs/swagger';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class AttachSpecialOrderFileDto {
  @ApiProperty({
    example: 'vehicle-damage.jpg',
  })
  @IsString()
  fileName: string;

  @ApiProperty({
    example: 'special-orders/42a7cf7e-0c1e-4bfb-b491-1e821b686e78/550e8400-e29b-41d4-a716-446655440000-vehicle-damage.jpg',
  })
  @IsString()
  objectKey: string;

  @ApiProperty({
    example: 'https://media.motopartng.com/special-orders/...',
  })
  @IsString()
  fileUrl: string;

  @ApiProperty({
    example: 'image/jpeg',
    enum: ['image/jpeg', 'image/png', 'image/webp'],
  })
  @IsString()
  @IsIn(['image/jpeg', 'image/png', 'image/webp'])
  mimeType: string;

  @ApiProperty({
    example: 245760,
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5242880)
  fileSize?: number;
}