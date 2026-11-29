import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class SpecialOrderMessageDto {
  @ApiProperty({
    example:
      'Please provide a clearer picture of the part and confirm whether you require OEM.',
  })
  @IsString()
  @IsNotEmpty()
  message: string;
}