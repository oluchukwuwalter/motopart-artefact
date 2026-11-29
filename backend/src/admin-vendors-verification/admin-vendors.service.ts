import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VendorApprovalStatus } from '@prisma/client';

@Injectable()
export class AdminVendorsVerificationService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================
  // GET ALL REGISTERED VENDORS
  // ============================================================
  //
  // VendorProfile is the source of truth for Vendor Management.
  // Every VENDOR account should have a VendorProfile.
  //
  // A Shop is optional because a vendor can exist before
  // completing shop setup.
  // ============================================================

  async findAll() {
    const profiles = await this.prisma.vendorProfile.findMany({
      include: {
        user: {
          include: {
            shop: {
              include: {
                market: true,
                lane: true,
              },
            },
          },
        },
      },
      orderBy: {
        user: {
          createdAt: 'asc',
        },
      },
    });

    return profiles.map((profile) => {
      const user = profile.user;
      const shop = user.shop;

      return {
        // Vendor Management identity
        id: profile.id,
        userId: profile.userId,

        // Personal information
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,

        // Vendor profile information
        phone: profile.phone,
        profileImage: profile.profileImage,

        // Shop information.
        // Pending vendors may legitimately have no shop yet.
        shopId: shop?.id ?? null,
        businessName: shop?.businessName ?? null,
        shopNumber: shop?.shopNumber ?? null,
        marketName: shop?.market?.name ?? null,
        laneName: shop?.lane?.name ?? null,

        // Approval / verification
        approvalStatus:
          profile.approvalStatus ??
          VendorApprovalStatus.PENDING,

        verified: profile.verified,

        isVerified:
          profile.approvalStatus ===
            VendorApprovalStatus.APPROVED &&
          profile.verified,

        featured: profile.featured,

        // Approval audit fields
        rejectionReason: profile.rejectionReason,
        approvedAt: profile.approvedAt,
        approvedById: profile.approvedById,

        // Preserve the underlying records for future UI use
        user,
        shop,
      };
    });
  }

  // ============================================================
  // GET VENDOR PROFILE BY VENDOR PROFILE ID
  // ============================================================
  //
  // Vendor Management now uses VendorProfile.id as the vendor
  // identity. This allows actions to work even when a vendor
  // does not yet have a Shop.
  // ============================================================

  private async getVendorProfileById(
    vendorProfileId: string,
  ) {
    const profile =
      await this.prisma.vendorProfile.findUnique({
        where: {
          id: vendorProfileId,
        },
      });

    if (!profile) {
      throw new NotFoundException(
        'Vendor profile not found',
      );
    }

    return profile;
  }

  // ============================================================
  // APPROVE
  // ============================================================

  async approveVendor(
    vendorProfileId: string,
    adminUserId?: string,
  ) {
    const profile =
      await this.getVendorProfileById(
        vendorProfileId,
      );

    return this.prisma.vendorProfile.update({
      where: {
        id: profile.id,
      },
      data: {
        approvalStatus:
          VendorApprovalStatus.APPROVED,
        verified: true,
        approvedAt: new Date(),
        approvedById: adminUserId ?? null,
        rejectionReason: null,
      },
    });
  }

  // ============================================================
  // REJECT
  // ============================================================

  async rejectVendor(
    vendorProfileId: string,
    rejectionReason?: string,
  ) {
    const profile =
      await this.getVendorProfileById(
        vendorProfileId,
      );

    if (!rejectionReason?.trim()) {
      throw new BadRequestException(
        'A rejection reason is required.',
      );
    }

    return this.prisma.vendorProfile.update({
      where: {
        id: profile.id,
      },
      data: {
        approvalStatus:
          VendorApprovalStatus.REJECTED,
        verified: false,
        featured: false,
        approvedAt: null,
        approvedById: null,
        rejectionReason:
          rejectionReason.trim(),
      },
    });
  }

  // ============================================================
  // SUSPEND
  // ============================================================

  async suspendVendor(
    vendorProfileId: string,
    reason?: string,
  ) {
    const profile =
      await this.getVendorProfileById(
        vendorProfileId,
      );

    return this.prisma.vendorProfile.update({
      where: {
        id: profile.id,
      },
      data: {
        approvalStatus:
          VendorApprovalStatus.SUSPENDED,
        verified: false,
        featured: false,
        approvedAt: null,
        approvedById: null,
        rejectionReason:
          reason?.trim() || null,
      },
    });
  }

  // ============================================================
  // REMOVE VERIFICATION / RETURN TO PENDING
  // ============================================================

  async unverifyVendor(
    vendorProfileId: string,
  ) {
    const profile =
      await this.getVendorProfileById(
        vendorProfileId,
      );

    return this.prisma.vendorProfile.update({
      where: {
        id: profile.id,
      },
      data: {
        approvalStatus:
          VendorApprovalStatus.PENDING,
        verified: false,
        featured: false,
        approvedAt: null,
        approvedById: null,
        rejectionReason: null,
      },
    });
  }
}