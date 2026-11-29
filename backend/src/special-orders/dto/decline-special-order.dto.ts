import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class DeclineSpecialOrderDto {
  @ApiProperty({
    example:
      'The requested part could not be sourced within the required procurement period.',
  })
  @IsString()
  @IsNotEmpty()
  reason: string;
}