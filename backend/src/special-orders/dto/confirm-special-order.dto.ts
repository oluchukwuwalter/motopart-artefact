import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { SpecialOrderPaymentMethod } from '@prisma/client';

export class ConfirmSpecialOrderDto {
  @ApiProperty({
    enum: SpecialOrderPaymentMethod,
    example: SpecialOrderPaymentMethod.PAY_ON_DELIVERY,
  })
  @IsEnum(SpecialOrderPaymentMethod)
  paymentMethod: SpecialOrderPaymentMethod;
}