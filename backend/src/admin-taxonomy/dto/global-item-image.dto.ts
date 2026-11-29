import { IsBoolean, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateGlobalItemImageDto {
  @IsString()
  @IsUrl()
  imageUrl: string;

  @IsString()
  objectKey: string;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}