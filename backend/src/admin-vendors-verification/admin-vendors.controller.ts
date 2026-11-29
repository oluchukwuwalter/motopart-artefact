import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AdminVendorsVerificationService } from './admin-vendors.service';

class RejectVendorDto {
  rejectionReason!: string;
}

class SuspendVendorDto {
  reason?: string;
}

@ApiTags('Admin Vendors')
@Controller('api/v1/admin/vendors')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPERADMIN)
@ApiBearerAuth()
export class AdminVendorsVerificationController {
  constructor(
    private readonly vendorsService: AdminVendorsVerificationService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Get all vendors for Super Admin review',
  })
  async getAllVendors() {
    return this.vendorsService.findAll();
  }

@Patch(':id/approve')
@ApiOperation({
  summary: 'Approve a vendor',
})
async approveVendor(
  @Param('id') id: string,
  @Req() req: any,
) {
  return this.vendorsService.approveVendor(
    id,
    req.user.id,
  );
}

  @Patch(':id/reject')
  @ApiOperation({
    summary: 'Reject a vendor',
  })
  async rejectVendor(
    @Param('id') id: string,
    @Body(ValidationPipe) dto: RejectVendorDto,
  ) {
    return this.vendorsService.rejectVendor(
      id,
      dto.rejectionReason,
    );
  }

  @Patch(':id/suspend')
  @ApiOperation({
    summary: 'Suspend a vendor',
  })
  async suspendVendor(
    @Param('id') id: string,
    @Body(ValidationPipe) dto: SuspendVendorDto,
  ) {
    return this.vendorsService.suspendVendor(
      id,
      dto.reason,
    );
  }

  @Patch(':id/unverify')
  @ApiOperation({
    summary: 'Return vendor to pending/unverified status',
  })
  async unverifyVendor(@Param('id') id: string) {
    return this.vendorsService.unverifyVendor(id);
  }
}