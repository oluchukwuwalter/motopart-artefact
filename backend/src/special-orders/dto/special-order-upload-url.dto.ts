import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt, IsString, Max, Min } from 'class-validator';

export class SpecialOrderUploadUrlDto {
  @ApiProperty({
    example: 'vehicle-damage.jpg',
    description: 'Original image filename',
  })
  @IsString()
  fileName: string;

  @ApiProperty({
    example: 'image/jpeg',
    description: 'Image MIME type',
    enum: ['image/jpeg', 'image/png', 'image/webp'],
  })
  @IsString()
  @IsIn(['image/jpeg', 'image/png', 'image/webp'])
  contentType: string;

  @ApiProperty({
    example: 245760,
    description: 'Image size in bytes. Maximum 5 MB.',
    minimum: 1,
    maximum: 5242880,
  })
  @IsInt()
  @Min(1)
  @Max(5242880)
  fileSize: number;
}