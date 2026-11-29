import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { 
  IsString, 
  IsUUID, 
  IsOptional, 
  MaxLength, 
  IsEmail, 
  IsEnum, 
  IsNotEmpty 
} from 'class-validator';
import { ContactMethod } from '@prisma/client'; 

export class CreateShopDto {
  @ApiProperty({ 
    description: 'The UUID of the vendor joining the lane', 
    example: '550e8400-e29b-41d4-a716-446655440000' 
  })
  @IsUUID()
  @IsNotEmpty()
  vendorId: string;

  @ApiProperty({ 
    description: 'The UUID of the market', 
    example: '123e4567-e89b-12d3-a456-426614174000' 
  })
  @IsUUID()
  @IsNotEmpty()
  marketId: string;

  @ApiProperty({ 
    description: 'The UUID of the lane within the market', 
    example: '987fcdeb-51a2-43d7-9012-345678901234' 
  })
  @IsUUID()
  @IsNotEmpty()
  laneId: string;

  @ApiProperty({ 
    description: 'The registered or trading name of the business', 
    example: 'AutoParts Hub Ltd',
    maxLength: 255
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  businessName: string;

  @ApiProperty({ 
    description: 'The physical shop or stall number', 
    example: 'Block B, Shop 14',
    maxLength: 50
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  shopNumber: string;

  @ApiPropertyOptional({ 
    description: 'CAC Registration Number (if applicable)', 
    example: 'RC1234567',
    maxLength: 255
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  bizRegNum?: string;

  @ApiProperty({ 
    description: 'Business contact phone number', 
    example: '+2348012345678',
    maxLength: 20
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  bizPhone: string;

  @ApiProperty({ 
    description: 'Preferred method of contact', 
    enum: ContactMethod,
    example: ContactMethod.PHONE 
  })
  @IsEnum(ContactMethod)
  @IsNotEmpty()
  preferredContact: ContactMethod;

  @ApiPropertyOptional({ 
    description: 'Business email address', 
    example: 'contact@autopartshub.com',
    maxLength: 255
  })
  @IsEmail()
  @IsOptional()
  @MaxLength(255)
  bizEmail?: string;
}