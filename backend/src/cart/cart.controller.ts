import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
  };
}

@Controller('cart')
@UseGuards(AuthGuard('jwt'))
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  async getCart(@Req() req: AuthenticatedRequest) {
    return this.cartService.getCart(req.user.id);
  }

  @Post()
  async addToCart(
    @Req() req: AuthenticatedRequest,
    @Body() dto: AddToCartDto,
  ) {
    return this.cartService.addToCart(req.user.id, dto);
  }

  @Patch('items/:id')
  async updateCartItem(
    @Req() req: AuthenticatedRequest,
    @Param('id') itemId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateCartItem(
      req.user.id,
      itemId,
      dto,
    );
  }

  @Delete('items/:id')
  async removeCartItem(
    @Req() req: AuthenticatedRequest,
    @Param('id') itemId: string,
  ) {
    return this.cartService.removeCartItem(
      req.user.id,
      itemId,
    );
  }

  @Delete()
  async clearCart(@Req() req: AuthenticatedRequest) {
    return this.cartService.clearCart(req.user.id);
  }
}