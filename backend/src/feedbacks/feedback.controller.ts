import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ValidationPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FeedbackService } from './feedback.service';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { JwtAuthGuard } from '../common/guards/jwt.guard'; 
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Feedback')
@Controller('api/v1') 
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  // =====================================
// PUBLIC ROUTE
// =====================================

@Post('public/feedback')
@ApiOperation({ summary: 'Submit user feedback from the storefront' })
create(@Body(ValidationPipe) createFeedbackDto: CreateFeedbackDto) {
  return this.feedbackService.create(createFeedbackDto);
}

@Get('public/testimonials')
@ApiOperation({ summary: 'Get published public testimonials' })
getTestimonials() {
  return this.feedbackService.findTestimonials();
}

  // =====================================
  // PROTECTED ADMIN ROUTES
  // =====================================
  
  @Get('admin/feedback')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPERADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: Get all feedback messages' })
  findAll() {
    return this.feedbackService.findAll();
  }

  @Patch('admin/feedback/:id/read')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPERADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: Mark a feedback message as read' })
  markAsRead(@Param('id') id: string) {
    return this.feedbackService.markAsRead(id);
  }

  @Delete('admin/feedback/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPERADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: Delete a feedback message' })
  remove(@Param('id') id: string) {
    return this.feedbackService.remove(id);
  }
}