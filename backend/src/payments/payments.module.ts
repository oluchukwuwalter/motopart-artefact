import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import {
  PAYMENT_GATEWAY,
} from './gateways/payment-gateway.interface';
import { PaystackGateway } from './gateways/paystack.gateway';

@Module({
  imports: [PrismaModule],
  controllers: [PaymentsController],
  providers: [
    PaymentsService,
    PaystackGateway,
    {
      provide: PAYMENT_GATEWAY,
      useExisting: PaystackGateway,
    },
  ],
  exports: [PaymentsService],
})
export class PaymentsModule {}