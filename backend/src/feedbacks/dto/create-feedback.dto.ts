import { IsString, IsEmail, IsNotEmpty, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFeedbackDto {
  @ApiProperty({ 
    example: 'John Doe', 
    description: 'The name of the user submitting feedback' 
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({ 
    example: 'john@example.com', 
    description: 'The email address of the user' 
  })
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(255)
  email: string;

  @ApiProperty({ 
    example: 'This platform is incredibly easy to use!', 
    description: 'The actual feedback message' 
  })
  @IsString()
  @IsNotEmpty()
  message: string;
}