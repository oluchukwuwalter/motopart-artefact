import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RequestInformationDto {
  @ApiProperty({
    example:
      'Please provide the engine number and a clearer photograph of the existing part.',
  })
  @IsString()
  @IsNotEmpty()
  message: string;
}