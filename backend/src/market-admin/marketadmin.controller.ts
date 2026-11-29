import { Controller, Post, Body, Delete, Param, Get, UseGuards } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { MarketAdminService } from './marketadmin.service';
import { CreateMarketAdminDto } from './dto/create-market-admin.dto';

@ApiTags('Super Admin')
@ApiBearerAuth()     
@Controller('api/v1/super-admin/market-admins')
@UseGuards(JwtAuthGuard, RolesGuard) 
@Roles(Role.SUPERADMIN) 
export class MarketAdminController {
  constructor(private readonly adminService: MarketAdminService) {}

  @Get()
  @ApiOperation({ summary: 'Retrieve all Market Admins' })
  @ApiResponse({ status: 200, description: 'List of all market admins retrieved successfully.' })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  findAllMarketAdmins() {
    return this.adminService.findAllMarketAdmins();
  }

  @Post()
  @ApiOperation({ summary: 'Create a new Market Admin' })
  @ApiBody({ type: CreateMarketAdminDto })
  @ApiResponse({ status: 201, description: 'Market Admin created successfully.' })
  @ApiResponse({ status: 409, description: 'User already exists.' })
  createMarketAdmin(@Body() createDto: CreateMarketAdminDto) {
    return this.adminService.createMarketAdmin(createDto.email, createDto.password);
  }

  @Delete('/:id')
  @ApiOperation({ summary: 'Remove a Market Admin' })
  @ApiResponse({ status: 200, description: 'Market Admin removed successfully.' })
  removeMarketAdmin(@Param('id') id: string) {
    return this.adminService.removeMarketAdmin(id);
  }
}