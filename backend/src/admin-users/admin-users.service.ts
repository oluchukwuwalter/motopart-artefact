import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import * as crypto from 'crypto';
import { EmailService } from '../common/email.service';

@Injectable()
export class AdminUsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  private sanitizeUser(user: any) {
    if (!user) return null;

    const {
      password,
      otpCode,
      otpCreatedAt,
      otpExpiresAt,
      ...safeUser
    } = user;

    return safeUser;
  }

  async createUser(dto: CreateAdminUserDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: {
        email: dto.email.toLowerCase().trim(),
      },
    });

    if (existingUser) {
      throw new ConflictException(
        'A user with this email address already exists.',
      );
    }

    if (dto.role === Role.SUPERADMIN) {
      throw new BadRequestException(
        'SUPERADMIN accounts cannot be created through User Management.',
      );
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);

    const user = await this.prisma.user.create({
      data: {
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        email: dto.email.toLowerCase().trim(),
        phone: dto.phone?.trim() || null,
        password: hashedPassword,
        role: dto.role,

        // Super Admin is creating and approving the account.
        emailVerified: true,
        isActive: true,

        ...(dto.role === Role.VENDOR
          ? {
              vendorProfile: {
                create: {
                  phone: dto.phone?.trim() || null,
                },
              },
            }
          : {}),
      },
      include: {
        vendorProfile: true,
        shop: true,
      },
    });

    return this.sanitizeUser(user);
  }

  async listUsers(filters?: {
    role?: Role;
    isActive?: boolean;
    search?: string;
  }) {
    // SUPERADMIN accounts are deliberately excluded from User Management.
    const where: any = {
      role: { not: Role.SUPERADMIN },
    };

    if (filters?.role && filters.role !== Role.SUPERADMIN) {
      where.role = filters.role;
    }

    if (typeof filters?.isActive === 'boolean') {
      where.isActive = filters.isActive;
    }

    if (filters?.search?.trim()) {
      const search = filters.search.trim();

      where.OR = [
        {
          email: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          firstName: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          lastName: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }

    const users = await this.prisma.user.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        vendorProfile: {
          select: {
            id: true,
            verified: true,
            featured: true,
            profileImage: true,
          },
        },
        shop: {
          select: {
            id: true,
            businessName: true,
            marketId: true,
            laneId: true,
          },
        },
      },
    });

    return {
      total: users.length,
      users: users.map((user) => this.sanitizeUser(user)),
    };
  }

  async getUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        vendorProfile: true,
        shop: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === Role.SUPERADMIN) {
      throw new BadRequestException(
        'SUPERADMIN accounts are managed outside User Management.',
      );
    }

    return this.sanitizeUser(user);
  }

  async getSummary() {
    const [
      total,
      buyers,
      vendors,
      marketAdmins,
      superAdmins,
      active,
      inactive,
      verified,
      unverified,
    ] = await Promise.all([
      this.prisma.user.count(),

      this.prisma.user.count({
        where: { role: Role.BUYER },
      }),

      this.prisma.user.count({
        where: { role: Role.VENDOR },
      }),

      this.prisma.user.count({
        where: { role: Role.MARKETADMIN },
      }),

      this.prisma.user.count({
        where: { role: Role.SUPERADMIN },
      }),

      this.prisma.user.count({
        where: { isActive: true },
      }),

      this.prisma.user.count({
        where: { isActive: false },
      }),

      this.prisma.user.count({
        where: { emailVerified: true },
      }),

      this.prisma.user.count({
        where: { emailVerified: false },
      }),
    ]);

    return {
      total,
      buyers,
      vendors,
      marketAdmins,
      superAdmins,
      active,
      inactive,
      verified,
      unverified,
    };
  }

  async updateRole(
    id: string,
    role: Role,
    actingAdminId: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // SUPERADMIN accounts are managed outside User Management.
    if (user.role === Role.SUPERADMIN) {
      throw new BadRequestException(
        'SUPERADMIN accounts are managed outside User Management.',
      );
    }

    // Prevent the currently authenticated Super Admin from removing
    // their own Super Admin role.
    if (user.id === actingAdminId && role !== Role.SUPERADMIN) {
      throw new BadRequestException(
        'You cannot remove your own SUPERADMIN role.',
      );
    }

    // Prevent promotion to SUPERADMIN through User Management.
    if (role === Role.SUPERADMIN) {
      throw new BadRequestException(
        'Users cannot be promoted to SUPERADMIN through User Management.',
      );
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: { role },
    });

    return {
      message: 'User role updated successfully',
      user: this.sanitizeUser(updated),
    };
  }

  async updateStatus(
    id: string,
    isActive: boolean,
    actingAdminId: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // SUPERADMIN accounts are managed outside User Management.
    if (user.role === Role.SUPERADMIN) {
      throw new BadRequestException(
        'SUPERADMIN accounts are managed outside User Management.',
      );
    }

    if (user.id === actingAdminId && !isActive) {
      throw new BadRequestException(
        'You cannot deactivate your own account.',
      );
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: { isActive },
    });

    return {
      message: isActive
        ? 'User account activated successfully'
        : 'User account deactivated successfully',
      user: this.sanitizeUser(updated),
    };
  }

  async verifyEmail(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // SUPERADMIN accounts are managed outside User Management.
    if (user.role === Role.SUPERADMIN) {
      throw new BadRequestException(
        'SUPERADMIN accounts are managed outside User Management.',
      );
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        emailVerified: true,
        otpCode: null,
        otpCreatedAt: null,
        otpExpiresAt: null,
      },
    });

    return {
      message: 'User email verified successfully',
      user: this.sanitizeUser(updated),
    };
  }

  async resetPassword(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // SUPERADMIN accounts are managed outside User Management.
    if (user.role === Role.SUPERADMIN) {
      throw new BadRequestException(
        'SUPERADMIN accounts are managed outside User Management.',
      );
    }

    const temporaryPassword =
      `${crypto.randomBytes(6).toString('base64url')}Aa1!`;

    const hashedPassword = await bcrypt.hash(
      temporaryPassword,
      12,
    );

    await this.prisma.user.update({
      where: { id },
      data: {
        password: hashedPassword,
      },
    });

    await this.emailService.sendAdminOnboadingEmail(
      user.email,
      this.roleLabel(user.role),
      temporaryPassword,
    );

    return {
      message:
        'A temporary password has been generated and sent to the user email.',
    };
  }

  private roleLabel(role: Role) {
    switch (role) {
      case Role.SUPERADMIN:
        return 'SUPER ADMIN';

      case Role.MARKETADMIN:
        return 'MARKET ADMIN';

      case Role.VENDOR:
        return 'VENDOR';

      default:
        return 'BUYER';
    }
  }
}