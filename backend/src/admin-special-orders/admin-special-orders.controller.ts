import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { Role } from '@prisma/client';

import { JwtAuthGuard } from '../common/guards/jwt.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { AdminSpecialOrdersService } from './admin-special-orders.service';

import { DeclineSpecialOrderDto } from '../special-orders/dto/decline-special-order.dto';
import { RequestInformationDto } from '../special-orders/dto/request-information.dto';

@ApiTags('Admin - Special Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPERADMIN)
@Controller('admin/special-orders')
export class AdminSpecialOrdersController {
  constructor(
    private readonly adminSpecialOrdersService: AdminSpecialOrdersService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'List all Special Orders',
  })
  findAll() {
    return this.adminSpecialOrdersService.findAll();
  }

  @Get('summary')
  @ApiOperation({
    summary: 'Get Special Order summary',
  })
  getSummary() {
    return this.adminSpecialOrdersService.getSummary();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get one Special Order',
  })
  getOne(@Param('id') id: string) {
    return this.adminSpecialOrdersService.getOne(id);
  }

  @Patch(':id/approve')
  @ApiOperation({
    summary: 'Approve a Special Order',
  })
  approve(@Req() req: any, @Param('id') id: string) {
    return this.adminSpecialOrdersService.approve(
      id,
      req.user.id,
    );
  }

  @Patch(':id/decline')
  @ApiOperation({
    summary: 'Decline a Special Order',
  })
  decline(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: DeclineSpecialOrderDto,
  ) {
    return this.adminSpecialOrdersService.decline(
      id,
      req.user.id,
      dto,
    );
  }

  @Patch(':id/request-information')
  @ApiOperation({
    summary: 'Request additional information',
  })
  requestInformation(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: RequestInformationDto,
  ) {
    return this.adminSpecialOrdersService.requestInformation(
      id,
      req.user.id,
      dto,
    );
  }
}

