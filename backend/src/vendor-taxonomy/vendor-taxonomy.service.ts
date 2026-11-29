import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VendorOnboardingService {
  constructor(private prisma: PrismaService) {}

  // ==========================================
  // PROFILE
  // ==========================================

  async getVendorProfile(userId: string) {
  const shop = await this.prisma.shop.findUnique({
    where: { vendorId: userId },

    include: {
      joinedCategories: {
        include: {
          category: true,
        },
      },

      joinedSubCategories: {
        include: {
          subCategory: {
            include: {
              category: true,
            },
          },
        },
      },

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
    },
  });

  if (!shop) return null;

  return {
    shop,

    joinedCategoryIds: shop.joinedCategories.map(
      (item) => item.categoryId,
    ),

    joinedSubCategoryIds: shop.joinedSubCategories.map(
      (item) => item.subCategoryId,
    ),

    inventory: shop.inventory,
  };
}

  // ==========================================
  // INTERNAL SHOP LOOKUP
  // ==========================================

  private async getVendorShop(userId: string) {
    const shop = await this.prisma.shop.findUnique({
      where: {
        vendorId: userId,
      },
    });

    if (!shop) {
      throw new NotFoundException(
        'Shop profile not found. Please save shop details first.',
      );
    }

    return shop;
  }

  // ==========================================
  // VALIDATE MARKET / LANE
  // ==========================================

  private async validateMarketAndLane(
    marketId: string,
    laneId: string,
  ) {
    const market = await this.prisma.market.findUnique({
      where: {
        id: marketId,
      },
    });

    if (!market) {
      throw new NotFoundException(
        'Selected market was not found.',
      );
    }

    if (market.status !== 'active') {
      throw new BadRequestException(
        'Selected market is not active.',
      );
    }

    const lane = await this.prisma.lane.findUnique({
      where: {
        id: laneId,
      },
    });

    if (!lane) {
      throw new NotFoundException(
        'Selected lane was not found.',
      );
    }

    if (lane.status !== 'active') {
      throw new BadRequestException(
        'Selected lane is not active.',
      );
    }

    if (lane.marketId !== marketId) {
      throw new BadRequestException(
        'Selected lane does not belong to the selected market.',
      );
    }

    return {
      market,
      lane,
    };
  }

  // ==========================================
  // SHOP CREATE / UPDATE
  // ==========================================

  async upsertShop(userId: string, dto: any) {
    const {
      bizPhone,
      ...restDto
    } = dto;

    await this.validateMarketAndLane(
      restDto.marketId,
      restDto.laneId,
    );

    let formattedPhone = bizPhone;

    if (bizPhone) {
      const cleaned = bizPhone.replace(/\D/g, '');

      if (cleaned.startsWith('234')) {
        formattedPhone = `+${cleaned}`;
      } else if (cleaned.startsWith('0')) {
        formattedPhone = `+234${cleaned.substring(1)}`;
      } else {
        formattedPhone = `+234${cleaned}`;
      }
    }

    const shopData = {
      ...restDto,
      bizPhone: formattedPhone,
    };

    return this.prisma.shop.upsert({
      where: {
        vendorId: userId,
      },

      update: shopData,

      create: {
        vendorId: userId,
        ...shopData,
      },
    });
  }

  // ==========================================
  // SHOP LOCATION ONLY
  // ==========================================

  async updateShopLocation(
    userId: string,
    dto: {
      marketId: string;
      laneId: string;
    },
  ) {
    const shop = await this.getVendorShop(userId);

    await this.validateMarketAndLane(
      dto.marketId,
      dto.laneId,
    );

    return this.prisma.shop.update({
      where: {
        id: shop.id,
      },

      data: {
        marketId: dto.marketId,
        laneId: dto.laneId,
      },

      include: {
        market: true,
        lane: true,
      },
    });
  }

  // ==========================================
  // SHOP DELETE
  // ==========================================

  async deleteShop(userId: string) {
    const shop = await this.prisma.shop.findUnique({
      where: {
        vendorId: userId,
      },
    });

    if (!shop) {
      throw new NotFoundException(
        'Shop profile not found.',
      );
    }

    return this.prisma.shop.delete({
      where: {
        vendorId: userId,
      },
    });
  }

  // ==========================================
  // OPTIONAL SHOP CATEGORY SELECTION
  // ==========================================

  async joinCategories(
    userId: string,
    categoryIds: string[],
  ) {
    const shop = await this.getVendorShop(userId);

    if (!categoryIds.length) {
      throw new BadRequestException(
        'At least one category is required.',
      );
    }

    const categories =
      await this.prisma.category.findMany({
        where: {
          id: {
            in: categoryIds,
          },
          status: 'active',
        },
      });

    if (categories.length !== categoryIds.length) {
      throw new BadRequestException(
        'One or more selected categories do not exist or are inactive.',
      );
    }

    const data = categoryIds.map((categoryId) => ({
      shopId: shop.id,
      categoryId,
    }));

    return this.prisma.shopCategory.createMany({
      data,
      skipDuplicates: true,
    });
  }

  async deleteCategory(
    userId: string,
    categoryId: string,
  ) {
    const shop = await this.getVendorShop(userId);

    return this.prisma.shopCategory.delete({
      where: {
        shopId_categoryId: {
          shopId: shop.id,
          categoryId,
        },
      },
    });
  }

  // ==========================================
  // OPTIONAL SHOP SUB-CATEGORY SELECTION
  // ==========================================

  async joinSubCategories(
    userId: string,
    subCategoryIds: string[],
  ) {
    const shop = await this.getVendorShop(userId);

    if (!subCategoryIds.length) {
      throw new BadRequestException(
        'At least one sub-category is required.',
      );
    }

    const subCategories =
      await this.prisma.subCategory.findMany({
        where: {
          id: {
            in: subCategoryIds,
          },
          status: 'active',
        },
      });

    if (
      subCategories.length !==
      subCategoryIds.length
    ) {
      throw new BadRequestException(
        'One or more selected sub-categories do not exist or are inactive.',
      );
    }

    const data = subCategoryIds.map(
      (subCategoryId) => ({
        shopId: shop.id,
        subCategoryId,
      }),
    );

    return this.prisma.shopSubCategory.createMany({
      data,
      skipDuplicates: true,
    });
  }

  async deleteSubCategory(
    userId: string,
    subCategoryId: string,
  ) {
    const shop = await this.getVendorShop(userId);

    return this.prisma.shopSubCategory.delete({
      where: {
        shopId_subCategoryId: {
          shopId: shop.id,
          subCategoryId,
        },
      },
    });
  }

  // ==========================================
  // VALIDATE GLOBAL ITEM
  // ==========================================

  private async validateGlobalItem(
    globalItemId: string,
  ) {
    const globalItem =
      await this.prisma.globalItem.findUnique({
        where: {
          id: globalItemId,
        },

        include: {
          subCategory: {
            include: {
              category: true,
            },
          },
        },
      });

    if (!globalItem) {
      throw new NotFoundException(
        'Selected global item was not found.',
      );
    }

    if (
      globalItem.subCategory.status !==
      'active'
    ) {
      throw new BadRequestException(
        'The selected sub-category is inactive.',
      );
    }

    if (
      globalItem.subCategory.category.status !==
      'active'
    ) {
      throw new BadRequestException(
        'The selected category is inactive.',
      );
    }

    return globalItem;
  }

  // ==========================================
  // ADD INVENTORY
  // ==========================================

  async addInventoryItem(
    userId: string,
    dto: {
      globalItemId: string;
      price: number;
      quantity: number;
      image?: string;
      make: string;
      model: string;
      description?: string;
    },
  ) {
    const shop = await this.getVendorShop(
      userId,
    );

    const globalItem =
      await this.validateGlobalItem(
        dto.globalItemId,
      );

    // Prevent an accidental duplicate listing
    // for the same GlobalItem / Make / Model.
    const existing =
      await this.prisma.vendorInventory.findFirst(
        {
          where: {
            shopId: shop.id,
            globalItemId: dto.globalItemId,
            vehicleMake: dto.make,
            vehicleModel: dto.model,
          },
        },
      );

    if (existing) {
      throw new BadRequestException(
        `You already have an inventory listing for ${globalItem.name} - ${dto.make} ${dto.model}. Use Edit instead.`,
      );
    }

    const newItem =
      await this.prisma.vendorInventory.create({
        data: {
          shopId: shop.id,
          globalItemId: dto.globalItemId,
          price: dto.price,
          qtyAvailable: dto.quantity,
          image: dto.image || '',
          vehicleMake: dto.make,
          vehicleModel: dto.model,
          description: dto.description,
        },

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
      });

    // Preserve existing first-post behaviour.
    const inventoryCount =
      await this.prisma.vendorInventory.count({
        where: {
          shopId: shop.id,
        },
      });

    if (inventoryCount === 1) {
      await this.prisma.vendorProfile.updateMany({
        where: {
          userId,
        },

        data: {
          firstpost: true,
        },
      });
    }

    return newItem;
  }

  // ==========================================
  // UPDATE INVENTORY
  // ==========================================

  async updateInventoryItem(
    userId: string,
    inventoryId: string,
    dto: {
      price?: number;
      quantity?: number;
      image?: string;
      make?: string;
      model?: string;
      description?: string;
    },
  ) {
    const shop = await this.getVendorShop(
      userId,
    );

    const existing =
      await this.prisma.vendorInventory.findFirst(
        {
          where: {
            id: inventoryId,
            shopId: shop.id,
          },
        },
      );

    if (!existing) {
      throw new NotFoundException(
        'Inventory listing not found.',
      );
    }

    const updated =
      await this.prisma.vendorInventory.update({
        where: {
          id: inventoryId,
        },

        data: {
          ...(dto.price !== undefined && {
            price: dto.price,
          }),

          ...(dto.quantity !== undefined && {
            qtyAvailable: dto.quantity,
          }),

          ...(dto.image !== undefined && {
            image: dto.image,
          }),

          ...(dto.make !== undefined && {
            vehicleMake: dto.make,
          }),

          ...(dto.model !== undefined && {
            vehicleModel: dto.model,
          }),

          ...(dto.description !== undefined && {
            description: dto.description,
          }),
        },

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
      });

    return updated;
  }

  // ==========================================
  // DELETE INVENTORY
  // ==========================================

  async deleteInventoryItem(
    userId: string,
    inventoryId: string,
  ) {
    const shop = await this.getVendorShop(
      userId,
    );

    const existing =
      await this.prisma.vendorInventory.findFirst(
        {
          where: {
            id: inventoryId,
            shopId: shop.id,
          },
        },
      );

    if (!existing) {
      throw new NotFoundException(
        'Inventory listing not found.',
      );
    }

    return this.prisma.vendorInventory.delete({
      where: {
        id: inventoryId,
      },
    });
  }
}