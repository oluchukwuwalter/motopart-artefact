import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VendorProfileService {
  constructor(
    private prisma: PrismaService,
  ) {}

  // ============================================================
  // GET VENDOR PROFILE
  // ============================================================

  async getProfile(userId: string) {
    const profile =
      await this.prisma.vendorProfile.findUnique({
        where: {
          userId,
        },

        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              otherNames: true,
              lastName: true,
              email: true,
              emailVerified: true,
            },
          },
        },
      });

    const shop =
      await this.prisma.shop.findUnique({
        where: {
          vendorId: userId,
        },

        include: {
          market: true,

          lane: true,

          inventory: {
            include: {
              globalItem: {
                include: {
                  subCategory: {
                    include: {
                      category: true,
                    },
                  },
                },
              },
            },
          },

          joinedCategories: true,

          joinedSubCategories: true,
        },
      });

    if (!profile) {
      throw new NotFoundException(
        'Vendor profile not found',
      );
    }

    return {
      profile,
      shop,
    };
  }

  // ============================================================
  // UPDATE PERSONAL VENDOR PROFILE
  // ============================================================

  async updateProfile(
    userId: string,
    data: any,
  ) {
    const {
      firstName,
      otherNames,
      lastName,

      phone,
      dob,
      homeAddress,
      state,
      lga,
      profileImage,
    } = data;

    // ----------------------------------------------------------
    // Verify vendor profile exists
    // ----------------------------------------------------------

    const existingProfile =
      await this.prisma.vendorProfile.findUnique({
        where: {
          userId,
        },
      });

    if (!existingProfile) {
      throw new NotFoundException(
        'Vendor profile not found',
      );
    }

    // ----------------------------------------------------------
    // Build VendorProfile update
    // ----------------------------------------------------------

    const vendorProfileData: any = {};

    if (phone !== undefined) {
      vendorProfileData.phone =
        phone.trim();
    }

    if (dob !== undefined) {
      vendorProfileData.dob =
        dob.trim() === ''
          ? null
          : new Date(dob);
    }

    if (homeAddress !== undefined) {
      vendorProfileData.homeAddress =
        homeAddress.trim() === ''
          ? null
          : homeAddress.trim();
    }

    if (state !== undefined) {
      vendorProfileData.state =
        state.trim();
    }

    if (lga !== undefined) {
      vendorProfileData.lga =
        lga.trim();
    }

    if (profileImage !== undefined) {
      vendorProfileData.profileImage =
        profileImage.trim();
    }

    // ----------------------------------------------------------
    // Build User update
    // ----------------------------------------------------------

    const userData: any = {};

    if (firstName !== undefined) {
      userData.firstName =
        firstName.trim();
    }

    if (otherNames !== undefined) {
      userData.otherNames =
        otherNames.trim() === ''
          ? null
          : otherNames.trim();
    }

    if (lastName !== undefined) {
      userData.lastName =
        lastName.trim();
    }

    // ----------------------------------------------------------
    // Update both records atomically
    // ----------------------------------------------------------

    const updatedProfile =
      await this.prisma.$transaction(
        async (tx) => {
          const updated =
            await tx.vendorProfile.update({
              where: {
                userId,
              },

              data: {
                ...vendorProfileData,

                ...(Object.keys(userData).length >
                  0
                  ? {
                      user: {
                        update: userData,
                      },
                    }
                  : {}),
              },

              include: {
                user: {
                  select: {
                    id: true,
                    firstName: true,
                    otherNames: true,
                    lastName: true,
                    email: true,
                    emailVerified: true,
                  },
                },
              },
            });

          return updated;
        },
      );

    // ----------------------------------------------------------
    // Return updated profile
    // ----------------------------------------------------------

    return {
      message:
        'Vendor profile updated successfully.',

      profile: updatedProfile,
    };
  }

  // ============================================================
  // UPDATE SHOP
  // ============================================================

  async updateShop(
    userId: string,
    data: any,
  ) {
    const shop =
      await this.prisma.shop.findUnique({
        where: {
          vendorId: userId,
        },
      });

    if (!shop) {
      throw new NotFoundException(
        'Shop not found',
      );
    }

    return this.prisma.shop.update({
      where: {
        vendorId: userId,
      },

      data,
    });
  }
}