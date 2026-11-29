import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
  RawBodyRequest,
} from "@nestjs/common";

import { AuthGuard } from "@nestjs/passport";
import type { Request, Response } from "express";

import { PaymentsService } from "./payments.service";
import { InitializePaymentDto } from "./dto/initialize-payment.dto";
import { VerifyPaymentDto } from "./dto/verify-payment.dto";

@Controller("payments")
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
  ) {}

  /**
   * Customer initializes payment for an order.
   */
  @UseGuards(AuthGuard("jwt"))
  @Post("initialize")
  async initialize(
    @Req() req: any,
    @Body() dto: InitializePaymentDto,
  ) {
    return this.paymentsService.initializePayment(
      req.user.id,
      dto.orderId,
    );
  }

  /**
   * Paystack redirects the customer here after checkout.
   */
  @Get("callback")
  async callback(
    @Query("reference") reference: string,
    @Res() res: Response,
  ) {
    const frontendUrl =
      process.env.FRONTEND_PAYMENT_RESULT_URL ||
      "http://localhost:3000/payments/result";

    if (!reference) {
      const url = new URL(frontendUrl);

      url.searchParams.set(
        "status",
        "FAILED",
      );

      url.searchParams.set(
        "message",
        "Missing payment reference.",
      );

      return res.redirect(url.toString());
    }

    try {
      const result =
        await this.paymentsService.verifyPayment(
          reference,
        );

      const url = new URL(frontendUrl);

      url.searchParams.set(
        "reference",
        reference,
      );

      url.searchParams.set(
        "status",
        result.status,
      );

      return res.redirect(
        url.toString(),
      );
    } catch (error) {
      const url = new URL(frontendUrl);

      url.searchParams.set(
        "reference",
        reference,
      );

      url.searchParams.set(
        "status",
        "FAILED",
      );

      url.searchParams.set(
        "message",
        "Unable to verify payment.",
      );

      return res.redirect(
        url.toString(),
      );
    }
  }

  /**
   * Paystack webhook.
   */
  @Post("webhook")
  async webhook(
    @Headers("x-paystack-signature")
    signature: string | undefined,

    @Req() req: RawBodyRequest<Request>,

    @Body() body: any,
  ) {
    return this.paymentsService.handleWebhook(
      signature,
      req.rawBody,
      body,
    );
  }

  /**
   * Customer retrieves their own payment.
   */
  @UseGuards(AuthGuard("jwt"))
  @Get(":reference")
  async getPayment(
    @Req() req: any,
    @Param("reference") reference: string,
  ) {
    return this.paymentsService.getPaymentByReference(
      req.user.id,
      reference,
    );
  }

  /**
   * Customer verifies their own payment.
   */
  @UseGuards(AuthGuard("jwt"))
  @Post("verify")
  async verify(
    @Req() req: any,
    @Body() dto: VerifyPaymentDto,
  ) {
    return this.paymentsService.verifyPaymentForUser(
      req.user.id,
      dto.reference,
    );
  }
}