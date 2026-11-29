import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import { Role } from '@prisma/client';

import { AdminUsersService } from './admin-users.service';

import { JwtAuthGuard } from '../common/guards/jwt.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';

@ApiTags('Admin Users')
@ApiBearerAuth()
@Controller('api/v1/admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPERADMIN)
export class AdminUsersController {
  constructor(
    private readonly adminUsersService: AdminUsersService,
  ) {}

  // ==========================================
  // LIST USERS
  // ==========================================


@Post()
@ApiOperation({
  summary: 'Create a customer, vendor, or market admin',
})
createUser(
  @Body(ValidationPipe) dto: CreateAdminUserDto,
) {
  return this.adminUsersService.createUser(dto);
}
  @Get()
  @ApiOperation({
    summary: 'List users for Super Admin',
  })
  @ApiQuery({
    name: 'role',
    required: false,
    enum: Role,
    description: 'Filter users by role',
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    type: Boolean,
    description: 'Filter users by account status',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description:
      'Search by first name, last name or email',
  })
  async listUsers(
    @Query('role') role?: Role,
    @Query('isActive') isActive?: string,
    @Query('search') search?: string,
  ) {
    return this.adminUsersService.listUsers({
      role,
      isActive:
        isActive === undefined
          ? undefined
          : isActive === 'true',
      search,
    });
  }

  // ==========================================
  // USER SUMMARY
  // ==========================================

  @Get('summary')
  @ApiOperation({
    summary: 'Get user management summary',
  })
  async getSummary() {
    return this.adminUsersService.getSummary();
  }

  // ==========================================
  // GET SINGLE USER
  // ==========================================

  @Get(':id')
  @ApiOperation({
    summary: 'Get a user by ID',
  })
  async getUser(
    @Param('id') id: string,
  ) {
    return this.adminUsersService.getUser(id);
  }

  // ==========================================
  // CHANGE USER ROLE
  // ==========================================

  @Patch(':id/role')
  @ApiOperation({
    summary: 'Change user role',
  })
  async updateRole(
    @Param('id') id: string,
    @Body(ValidationPipe)
    dto: UpdateUserRoleDto,
    @Req() req: any,
  ) {
    return this.adminUsersService.updateRole(
      id,
      dto.role,
      req.user.id,
    );
  }

  // ==========================================
  // ACTIVATE / DEACTIVATE USER
  // ==========================================

  @Patch(':id/status')
  @ApiOperation({
    summary: 'Activate or deactivate user',
  })
  async updateStatus(
    @Param('id') id: string,
    @Body(ValidationPipe)
    dto: UpdateUserStatusDto,
    @Req() req: any,
  ) {
    return this.adminUsersService.updateStatus(
      id,
      dto.isActive,
      req.user.id,
    );
  }

  // ==========================================
  // VERIFY USER EMAIL
  // ==========================================

  @Patch(':id/verify-email')
  @ApiOperation({
    summary: 'Verify user email',
  })
  async verifyEmail(
    @Param('id') id: string,
  ) {
    return this.adminUsersService.verifyEmail(id);
  }

  // ==========================================
  // RESET USER PASSWORD
  // ==========================================

  @Post(':id/reset-password')
  @ApiOperation({
    summary:
      'Generate and email a temporary password',
  })
  async resetPassword(
    @Param('id') id: string,
  ) {
    return this.adminUsersService.resetPassword(id);
  }
}