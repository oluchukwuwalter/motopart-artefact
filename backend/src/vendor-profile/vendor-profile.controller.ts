import { Controller, Get, Patch, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { VendorProfileService } from './vendor-profile.service';
import { UpdateShopDto, UpdateVendorProfileDto } from './dto/vendor.dto';

@ApiTags('Vendor Profile')
@Controller('api/v1/vendor/profile')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.VENDOR)
@ApiBearerAuth()
export class VendorProfileController {
  constructor(private readonly profileService: VendorProfileService) {}

  @Get()
  @ApiOperation({ summary: 'Get full vendor profile and shop' })
  async getProfile(@Req() req: any) {
    return this.profileService.getProfile(req.user.id);
  }

  @Patch('personal')
  @ApiOperation({ summary: 'Update personal vendor profile' })
  async updateProfile(@Req() req: any, @Body() dto: UpdateVendorProfileDto) {
    return this.profileService.updateProfile(req.user.id, dto);
  }

  @Patch('shop')
  @ApiOperation({ summary: 'Update shop business details' })
  async updateShop(@Req() req: any, @Body() dto: UpdateShopDto) {
    return this.profileService.updateShop(req.user.id, dto);
  }
}