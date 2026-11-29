import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateUploadUrlDto {
  @ApiProperty({
    example: 'brake-pad.jpg',
    description: 'Original image filename',
  })
  @IsString()
  fileName: string;

  @ApiProperty({
    example: 'image/jpeg',
    description: 'Image MIME type',
  })
  @IsString()
  contentType: string;

  @ApiProperty({
    example: 'products/images',
    required: false,
    description: 'R2 folder/prefix',
  })
  @IsOptional()
  @IsString()
  folder?: string;
}