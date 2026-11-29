import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFeedbackDto } from './dto/create-feedback.dto';

@Injectable()
export class FeedbackService {
  constructor(private prisma: PrismaService) {}

  // --- PUBLIC OPERATIONS ---
  async create(dto: CreateFeedbackDto) {
    return this.prisma.feedback.create({
      data: {
        name: dto.name,
        email: dto.email,
        message: dto.message,
      },
    });
  }

  async findTestimonials() {
    return this.prisma.feedback.findMany({
      where: {
        isTestimonial: true,
        isPublished: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        name: true,
        message: true,
        createdAt: true,
      },
    });
  }

  // --- ADMIN OPERATIONS ---
  async findAll() {
    return this.prisma.feedback.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async markAsRead(id: string) {
    const feedback = await this.prisma.feedback.findUnique({
      where: { id },
    });

    if (!feedback) {
      throw new NotFoundException('Feedback message not found');
    }

    return this.prisma.feedback.update({
      where: { id },
      data: { isRead: true },
    });
  }

  async remove(id: string) {
    const feedback = await this.prisma.feedback.findUnique({
      where: { id },
    });

    if (!feedback) {
      throw new NotFoundException('Feedback message not found');
    }

    return this.prisma.feedback.delete({
      where: { id },
    });
  }
}