import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { Roles } from "src/auth/decorators/roles.decorator";
import { JwtAuthGuard } from "src/common/guards/jwt.guard";
import { RolesGuard } from "src/common/guards/roles.guard";
import { AdminAnalyticsService } from "./admin-analytics.service";

@ApiTags('Analytics')
@Controller('api/v1/admin/analytics')
export class AdminAnalyticsController {
  constructor(private readonly service: AdminAnalyticsService) {}

  @Get()
  @ApiOperation({ summary: 'Retrieve all users analytics' })
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(Role.SUPERADMIN) @ApiBearerAuth()
  getMetrics() {
    return this.service.getDashboardMetrics();
  }
}