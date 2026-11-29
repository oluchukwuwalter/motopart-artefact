import { 
  Controller, 
  Get, 
  Post, 
  Patch, 
  Body, 
  Param, 
  UseGuards, 
  ValidationPipe 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FeaturedService } from './featured.service';
import { FeatureVendorDto } from './dto/feature-vendor.dto';
import { Role } from '@prisma/client';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';

@ApiTags('Admin - Featured Vendors')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPERADMIN) 
@Controller('api/v1/admin/featured-vendors') 
export class FeaturedController {
  constructor(private readonly featuredService: FeaturedService) {}

  @Get()
  @ApiOperation({ summary: 'Get all featured vendors' })
  getFeatured() {
    return this.featuredService.getFeatured();
  }

  @Post('feature')
  @ApiOperation({ summary: 'Feature a vendor by email' })
  featureVendor(@Body(ValidationPipe) dto: FeatureVendorDto) {
    return this.featuredService.featureByEmail(dto);
  }

  @Patch(':id/unfeature')
  @ApiOperation({ summary: 'Remove a vendor from the featured list' })
  unfeatureVendor(@Param('id') vendorProfileId: string) {
    return this.featuredService.unfeature(vendorProfileId);
  }
}