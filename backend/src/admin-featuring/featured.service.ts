import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FeatureVendorDto } from './dto/feature-vendor.dto';
import { PrismaService } from '../prisma/prisma.service';
import { VendorApprovalStatus } from '@prisma/client';

@Injectable()
export class FeaturedService {
  constructor(private readonly prisma: PrismaService) {}

  async getFeatured() {
    return this.prisma.vendorProfile.findMany({
      where: {
        featured: true,
        approvalStatus: VendorApprovalStatus.APPROVED,
        verified: true,
      },
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
            shop: true,
          },
        },
      },
    });
  }

  async featureByEmail(dto: FeatureVendorDto) {
    const user = await this.prisma.user.findUnique({
      where: {
        email: dto.email,
      },
      include: {
        vendorProfile: true,
        shop: {
          include: {
            market: true,
            lane: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(
        'No user found with this email.',
      );
    }

    if (user.role !== 'VENDOR' || !user.vendorProfile) {
      throw new BadRequestException(
        'This email does not belong to a registered vendor.',
      );
    }

    if (user.vendorProfile.featured) {
      throw new BadRequestException(
        'This vendor is already featured.',
      );
    }

    const missingRequirements: string[] = [];

    // Account must be active
    if (!user.isActive) {
      missingRequirements.push(
        'Vendor account is inactive.',
      );
    }

    // Vendor must be approved
    if (
      user.vendorProfile.approvalStatus !==
      VendorApprovalStatus.APPROVED
    ) {
      missingRequirements.push(
        'Vendor approval status must be APPROVED.',
      );
    }

    // Vendor must be verified
    if (!user.vendorProfile.verified) {
      missingRequirements.push(
        'Vendor must be verified.',
      );
    }

    // Vendor must have a configured shop
    if (!user.shop) {
      missingRequirements.push(
        'Vendor shop has not been configured.',
      );
    } else {
      // Shop must have a market
      if (!user.shop.market) {
        missingRequirements.push(
          'Vendor market has not been assigned.',
        );
      } else if (user.shop.market.status !== 'active') {
        missingRequirements.push(
          'Assigned market is not active.',
        );
      }

      // Shop must have a lane
      if (!user.shop.lane) {
        missingRequirements.push(
          'Vendor lane has not been assigned.',
        );
      } else if (user.shop.lane.status !== 'active') {
        missingRequirements.push(
          'Assigned lane is not active.',
        );
      }
    }

    // Do not change featured status if ANY requirement fails
    if (missingRequirements.length > 0) {
      throw new BadRequestException({
        message: 'Vendor cannot be featured.',
        reasons: missingRequirements,
      });
    }

    // All requirements satisfied
    return this.prisma.vendorProfile.update({
      where: {
        id: user.vendorProfile.id,
      },
      data: {
        featured: true,
      },
    });
  }

  async unfeature(vendorProfileId: string) {
    const profile =
      await this.prisma.vendorProfile.findUnique({
        where: {
          id: vendorProfileId,
        },
      });

    if (!profile) {
      throw new NotFoundException(
        'Vendor profile not found.',
      );
    }

    return this.prisma.vendorProfile.update({
      where: {
        id: vendorProfileId,
      },
      data: {
        featured: false,
      },
    });
  }
}