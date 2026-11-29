import { IsEmail, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class FeatureVendorDto {
  @ApiProperty({ 
    example: 'vendor@example.com', 
    description: 'The registered email of the vendor to feature' 
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty()
  email: string;
}