import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { R2Service } from '../storage/r2.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminTaxonomyService {
  constructor(
    private prisma: PrismaService,
    private readonly r2Service: R2Service,
  ) {}
  // ==========================================
  // FETCHING
  // ==========================================

  async getMarkets() {
    return this.prisma.market.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async getLanesByMarket(marketId: string) {
    return this.prisma.lane.findMany({
      where: { marketId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Categories are now GLOBAL master data.
  // They are no longer dependent on Market or Lane.
  async getCategories() {
    return this.prisma.category.findMany({
      where: { status: 'active' },
      orderBy: { name: 'asc' },
    });
  }

  async getSubCategoriesByCategory(categoryId: string) {
    return this.prisma.subCategory.findMany({
      where: {
        categoryId,
        status: 'active',
      },
      orderBy: { name: 'asc' },
    });
  }

  async getGlobalItemsBySubCategory(subCategoryId: string) {
  return this.prisma.globalItem.findMany({
    where: {
      subCategoryId,
    },
    include: {
      images: {
        where: { isPrimary: true },
        take: 1,
      },
    },
    orderBy: { name: 'asc' },
  });
}

  // ==========================================
  // MUTATIONS
  // ==========================================

  // Markets
  createMarket(dto: any) {
    return this.prisma.market.create({
      data: dto,
    });
  }

  updateMarket(id: string, dto: any) {
    return this.prisma.market.update({
      where: { id },
      data: dto,
    });
  }

  async deleteMarket(id: string) {
    const activeShops = await this.prisma.shop.count({
      where: { marketId: id },
    });

    if (activeShops > 0) {
      throw new BadRequestException(
        `Cannot delete Market: It currently contains ${activeShops} active shop(s).`,
      );
    }

    return this.prisma.market.delete({
      where: { id },
    });
  }

  // Lanes
  createLane(marketId: string, dto: any) {
    return this.prisma.lane.create({
      data: {
        ...dto,
        marketId,
      },
    });
  }

  updateLane(id: string, dto: any) {
    return this.prisma.lane.update({
      where: { id },
      data: dto,
    });
  }

  async deleteLane(id: string) {
    const activeShops = await this.prisma.shop.count({
      where: { laneId: id },
    });

    if (activeShops > 0) {
      throw new BadRequestException(
        `Cannot delete Lane: It currently contains ${activeShops} active shop(s).`,
      );
    }

    return this.prisma.lane.delete({
      where: { id },
    });
  }

  // Categories
  // Category is now GLOBAL master data.
  createCategory(dto: any) {
    return this.prisma.category.create({
      data: dto,
    });
  }

  updateCategory(id: string, dto: any) {
    return this.prisma.category.update({
      where: { id },
      data: dto,
    });
  }

  async deleteCategory(id: string) {
    const activeShops = await this.prisma.shopCategory.count({
      where: { categoryId: id },
    });

    if (activeShops > 0) {
      throw new BadRequestException(
        `Cannot delete Category: It is actively selected by ${activeShops} shop(s).`,
      );
    }

    return this.prisma.category.delete({
      where: { id },
    });
  }

  // Sub-Categories
  createSubCategory(categoryId: string, dto: any) {
    return this.prisma.subCategory.create({
      data: {
        ...dto,
        categoryId,
      },
    });
  }

  updateSubCategory(id: string, dto: any) {
    return this.prisma.subCategory.update({
      where: { id },
      data: dto,
    });
  }

  async deleteSubCategory(id: string) {
    const activeShops = await this.prisma.shopSubCategory.count({
      where: { subCategoryId: id },
    });

    if (activeShops > 0) {
      throw new BadRequestException(
        `Cannot delete Sub-Category: It is actively selected by ${activeShops} shop(s).`,
      );
    }

    return this.prisma.subCategory.delete({
      where: { id },
    });
  }

  // Global Items
  createGlobalItem(subCategoryId: string, dto: any) {
    return this.prisma.globalItem.create({
      data: {
        ...dto,
        subCategoryId,
      },
    });
  }

  updateGlobalItem(id: string, dto: any) {
    return this.prisma.globalItem.update({
      where: { id },
      data: dto,
    });
  }

  async deleteGlobalItem(id: string) {
  const inventoryCount = await this.prisma.vendorInventory.count({
    where: { globalItemId: id },
  });

  if (inventoryCount > 0) {
    throw new BadRequestException(
      `Cannot delete Global Item: It exists in the personal inventory of ${inventoryCount} vendor(s).`,
    );
  }

  const globalItem = await this.prisma.globalItem.findUnique({
    where: { id },
    include: {
      images: true,
    },
  });

  if (!globalItem) {
    throw new NotFoundException('Global Item not found.');
  }

  // Delete the physical image files from Cloudflare R2 first.
  for (const image of globalItem.images) {
    try {
      await this.r2Service.deleteObject(image.objectKey);
    } catch (error) {
      console.error(
        `Failed to delete R2 object ${image.objectKey}:`,
        error,
      );
    }
  }

  // GlobalItemImage records are removed by the Prisma cascade.
  return this.prisma.globalItem.delete({
    where: { id },
  });
}


    // ==========================================
  // GLOBAL ITEM IMAGES
  // ==========================================

  async getGlobalItemImages(globalItemId: string) {
    const globalItem = await this.prisma.globalItem.findUnique({
      where: { id: globalItemId },
    });

    if (!globalItem) {
      throw new NotFoundException('Global Item not found.');
    }

    return this.prisma.globalItemImage.findMany({
      where: { globalItemId },
      orderBy: [
        { isPrimary: 'desc' },
        { createdAt: 'asc' },
      ],
    });
  }

  async createGlobalItemImage(
    globalItemId: string,
    dto: {
      imageUrl: string;
      objectKey: string;
      isPrimary?: boolean;
    },
  ) {
    const globalItem = await this.prisma.globalItem.findUnique({
      where: { id: globalItemId },
    });

    if (!globalItem) {
      throw new NotFoundException('Global Item not found.');
    }

    const makePrimary = dto.isPrimary ?? false;

    return this.prisma.$transaction(async (tx) => {
      if (makePrimary) {
        await tx.globalItemImage.updateMany({
          where: { globalItemId },
          data: { isPrimary: false },
        });
      }

      return tx.globalItemImage.create({
        data: {
          globalItemId,
          imageUrl: dto.imageUrl,
          objectKey: dto.objectKey,
          isPrimary: makePrimary,
        },
      });
    });
  }

  async updateGlobalItemImage(
    globalItemId: string,
    imageId: string,
    dto: {
      imageUrl?: string;
      objectKey?: string;
      isPrimary?: boolean;
    },
  ) {
    const image = await this.prisma.globalItemImage.findFirst({
      where: {
        id: imageId,
        globalItemId,
      },
    });

    if (!image) {
      throw new NotFoundException(
        'Global Item image not found.',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.isPrimary === true) {
        await tx.globalItemImage.updateMany({
          where: { globalItemId },
          data: { isPrimary: false },
        });
      }

      return tx.globalItemImage.update({
        where: { id: imageId },
        data: {
          ...(dto.imageUrl !== undefined && {
            imageUrl: dto.imageUrl,
          }),
          ...(dto.objectKey !== undefined && {
            objectKey: dto.objectKey,
          }),
          ...(dto.isPrimary !== undefined && {
            isPrimary: dto.isPrimary,
          }),
        },
      });
    });
  }

  async deleteGlobalItemImage(
  globalItemId: string,
  imageId: string,
) {
  const image = await this.prisma.globalItemImage.findFirst({
    where: {
      id: imageId,
      globalItemId,
    },
  });

  if (!image) {
    throw new NotFoundException(
      'Global Item image not found.',
    );
  }

  // Prevent deletion of the primary image when
  // another image exists. The administrator must
  // explicitly promote another image first.
  if (image.isPrimary) {
    const otherImageCount =
      await this.prisma.globalItemImage.count({
        where: {
          globalItemId,
          id: {
            not: imageId,
          },
        },
      });

    if (otherImageCount > 0) {
      throw new BadRequestException(
        'This is the primary image. Set another image as primary before deleting it.',
      );
    }
  }

  await this.prisma.globalItemImage.delete({
    where: {
      id: imageId,
    },
  });

  try {
    await this.r2Service.deleteObject(
      image.objectKey,
    );
  } catch (error) {
    console.error(
      'R2 Global Item image deletion failed:',
      error,
    );
  }

  return {
    message:
      'Global Item image deleted successfully.',
    id: imageId,
  };
}
}