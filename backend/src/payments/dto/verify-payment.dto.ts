import { IsString, MinLength } from "class-validator";

export class VerifyPaymentDto {
  @IsString()
  @MinLength(3)
  reference: string;
}