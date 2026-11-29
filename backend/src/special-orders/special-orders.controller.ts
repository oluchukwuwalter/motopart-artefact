import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { JwtAuthGuard } from '../common/guards/jwt.guard';

import { SpecialOrdersService } from './special-orders.service';
import { CreateSpecialOrderDto } from './dto/create-special-order.dto';
import { SpecialOrderMessageDto } from './dto/special-order-message.dto';
import { ConfirmSpecialOrderDto } from './dto/confirm-special-order.dto';

@ApiTags('Special Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('special-orders')
export class SpecialOrdersController {
  constructor(
    private readonly specialOrdersService: SpecialOrdersService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Create a Special Order',
  })
  create(
    @Req() req: any,
    @Body() dto: CreateSpecialOrderDto,
  ) {
    return this.specialOrdersService.create(
      req.user.id,
      dto,
    );
  }

  @Get('my')
  @ApiOperation({
    summary: 'Get current customer Special Orders',
  })
  findMyOrders(@Req() req: any) {
    return this.specialOrdersService.findMyOrders(
      req.user.id,
    );
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get one customer Special Order',
  })
  findOne(
    @Req() req: any,
    @Param('id') id: string,
  ) {
    return this.specialOrdersService.findOneForCustomer(
      req.user.id,
      id,
    );
  }

  @Post(':id/messages')
  @ApiOperation({
    summary: 'Add a customer message to a Special Order',
  })
  addMessage(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: SpecialOrderMessageDto,
  ) {
    return this.specialOrdersService.addCustomerMessage(
      req.user.id,
      id,
      dto,
    );
  }

  @Patch(':id/confirm')
  @ApiOperation({
    summary: 'Confirm an approved Special Order',
  })
  confirm(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: ConfirmSpecialOrderDto,
  ) {
    return this.specialOrdersService.confirmByCustomer(
      req.user.id,
      id,
      dto,
    );
  }
}