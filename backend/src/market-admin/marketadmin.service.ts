import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service'; 
import * as bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { EmailService } from '../common/email.service';

@Injectable()
export class MarketAdminService {
  constructor(private prisma: PrismaService,  private emailService: EmailService,) {}

  async findAllMarketAdmins() {
    return this.prisma.user.findMany({
      where: { role: Role.MARKETADMIN },
      select: { id: true, email: true, createdAt: true }
    });
  }

async createMarketAdmin(email: string, password: string) {
  const existing = await this.prisma.user.findUnique({ where: { email } });
  if (existing) throw new ConflictException('User already exists');

  const hashedPassword = await bcrypt.hash(password, 12);
  
  // 1. Create the user
  const newUser = await this.prisma.user.create({
    data: {
      email,
      firstName: 'MARKET',
      lastName: 'ADMIN',
      password: hashedPassword,
      role: Role.MARKETADMIN,
      emailVerified: true
    }
  });

  try {
    await this.emailService.sendAdminOnboadingEmail(email, 'MARKET ADMIN', password);
  } catch (error) {
    console.error(`Failed to send onboarding email to ${email}:`, error);
  }

  return newUser;
}
  async removeMarketAdmin(id: string) {
    return this.prisma.user.delete({ where: { id } });
  }
}