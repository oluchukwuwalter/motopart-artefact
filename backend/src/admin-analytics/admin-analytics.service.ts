import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class AdminAnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardMetrics() {
    const nonAdminUserFilter = {
      user: {
        is: {
          role: { notIn: [Role.SUPERADMIN, Role.MARKETADMIN] },
        },
      },
    };

    const [total, verified, uniqueStatesResult, userGroups] = await Promise.all([
      this.prisma.shop.count({
        where: nonAdminUserFilter,
      }),

      this.prisma.shop.count({
        where: {
          ...nonAdminUserFilter,
          user: {
            is: {
              vendorProfile: {
                is: { verified: true },
              },
            },
          },
        },
      }),

      this.prisma.vendorProfile.findMany({
        where: {
          state: { not: null },
          user: {
            is: {
              role: {notIn: [Role.SUPERADMIN, Role.MARKETADMIN] },
              shop: { isNot: null },
            },
          },
        },
        select: { state: true },
        distinct: ['state'],
      }),

      this.prisma.user.groupBy({
        by: ['role'],
        _count: { id: true },
      }),
    ]);

    const userRoles = userGroups.reduce((acc, curr) => {
      acc[curr.role] = curr._count.id;
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      verified,
      states: uniqueStatesResult.length,
      userRoles, 
    };
  }
}