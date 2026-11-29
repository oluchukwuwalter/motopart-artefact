import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service'; 

@Injectable()
export class PublicService {
  constructor(private prisma: PrismaService) {}

  // 1. Get Categories for the Mega Menu
  async getCategories() {
    return this.prisma.category.findMany({
      where: { status: 'active' }, 
      orderBy: { name: 'asc' }
    });
  }

  // 2. Get Sub-Categories when hovering over a Category
  async getSubCategories(categoryId: string) {
    return this.prisma.subCategory.findMany({
      where: { 
        categoryId: categoryId,
        status: 'active' 
      },
      orderBy: { name: 'asc' }
    });
  }

  // 3. Global Search (Queries vendor inventories by GlobalItem name)
  async searchInventory(query: string) {
    if (!query || query.trim().length === 0) return [];

    return this.prisma.vendorInventory.findMany({
      where: {
        qtyAvailable: { gt: 0 }, 
        globalItem: {
          name: {
            contains: query.trim(),
            mode: 'insensitive', 
          }
        }
      },
      include: {
        globalItem: true, 
      },
      take: 15,
    });
  }

  async getInventoryDetails(inventoryId: string) {
    const inventoryItem = await this.prisma.vendorInventory.findUnique({
      where: { id: inventoryId },
      include: {
        globalItem: true,
        shop: {
          include: {
            market: true,
            lane: true
          }
        }
      }
    });

    if (!inventoryItem) {
      throw new NotFoundException('Inventory item not found');
    }
    return {
      inventoryItem: inventoryItem,
      globalItem: inventoryItem.globalItem,
      shop: inventoryItem.shop,
      market: inventoryItem.shop?.market
    };
  }

async getSubCategoryProducts(subCategoryId: string) {
  if (subCategoryId === 'all') {
    const inventory = await this.prisma.vendorInventory.findMany({
      take: 20,
      orderBy: { createdAt: 'desc' },
      include: { globalItem: true }
    });
    return {
      subCategory: { name: "All Products", description: "Showing latest available parts." },
      category: { name: "Inventory" },
      inventory: inventory
    };
  }

  const subCategory = await this.prisma.subCategory.findUnique({
    where: { id: subCategoryId },
    include: { category: true }
  });

  if (!subCategory) {
    throw new NotFoundException('Sub-Category not found');
  }

  const inventory = await this.prisma.vendorInventory.findMany({
    where: {
      qtyAvailable: { gt: 0 },
      globalItem: { subCategoryId: subCategoryId }
    },
    include: { globalItem: true },
    orderBy: { createdAt: 'desc' }
  });

  return {
    subCategory: {
      id: subCategory.id,
      name: subCategory.name,
      description: subCategory.description
    },
    category: {
      id: subCategory.category.id,
      name: subCategory.category.name
    },
    inventory: inventory
  };
}

async getShopProfile(shopId: string) {
    const shop = await this.prisma.shop.findUnique({
      where: { id: shopId },
      include: {
        market: true,
        lane: true,
        user: {
          include: {
            vendorProfile: true
          }
        },
        inventory: {
          where: { qtyAvailable: { gt: 0 } }, 
          include: {
            globalItem: {
              include: {
                subCategory: {
                  include: {
                    category: true
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!shop) throw new NotFoundException("Shop not found");
    return {
      shop: {
        id: shop.id,
        businessName: shop.businessName,
        bizPhone: shop.bizPhone,
        bizEmail: shop.bizEmail,
        shopNumber: shop.shopNumber,
        galleryImages: shop.galleryImages,
      },
      market: shop.market,
      lane: shop.lane,
      profile: shop.user?.vendorProfile || null,
      user: {
        firstName: shop.user?.firstName,
        lastName: shop.user?.lastName,
      },
      inventory: shop.inventory 
    };
  }

// ==========================================
// PUBLIC VENDOR DIRECTORY
// ==========================================

async getVendors(
  search?: string,
  marketId?: string,
  categoryId?: string,
  page: number = 1,
  limit: number = 12,
) {
  const skip = (page - 1) * limit;
  const query = search?.trim();

  const where: any = {
    market: {
      status: 'active',
    },
    lane: {
      status: 'active',
    },
    user: {
      isActive: true,
      vendorProfile: {
        approvalStatus: 'APPROVED',
        verified: true,
      },
    },

    ...(marketId
      ? {
          marketId,
        }
      
      : {}),

    ...(categoryId
      ? {
          joinedCategories: {
            some: {
              categoryId,
            },
          },
        }
      : {}),

    ...(query
      ? {
          OR: [
            {
              businessName: {
                contains: query,
                mode: 'insensitive',
              },
            },
            {
              shopNumber: {
                contains: query,
                mode: 'insensitive',
              },
            },
            {
              user: {
                firstName: {
                  contains: query,
                  mode: 'insensitive',
                },
              },
            },
            {
              user: {
                lastName: {
                  contains: query,
                  mode: 'insensitive',
                },
              },
            },
            {
              market: {
                name: {
                  contains: query,
                  mode: 'insensitive',
                },
              },
            },
            {
              lane: {
                name: {
                  contains: query,
                  mode: 'insensitive',
                },
              },
            },
          ],
        }
      : {}),
  };

  const [data, total] = await Promise.all([
    this.prisma.shop.findMany({
      where,
      orderBy: {
  businessName: 'asc',
},
      skip,
      take: limit,

      include: {
        market: true,
        lane: true,

        user: {
          select: {
            firstName: true,
            lastName: true,

            vendorProfile: {
              select: {
                featured: true,
                verified: true,
                profileImage: true,
              },
            },
          },
        },

        joinedCategories: {
          include: {
            category: true,
          },
        },

        _count: {
          select: {
            inventory: true,
          },
        },
      },
    }),

    this.prisma.shop.count({ where }),
  ]);

  return {
    data,
    hasNextPage: skip + data.length < total,
    total,
  };
}


//Market queries
async getMarkets(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.market.findMany({
        where: { status: 'active' },
        orderBy: { name: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.market.count({ where: { status: 'active' } })
    ]);
    return { data, hasNextPage: skip + data.length < total };
  }

  async getLanesByMarket(marketId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.lane.findMany({
        where: { marketId: marketId, status: 'active' },
        orderBy: { name: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.lane.count({ where: { marketId: marketId, status: 'active' } })
    ]);
    return { data, hasNextPage: skip + data.length < total };
  }

  async getShopsByLane(laneId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.shop.findMany({
        where: { laneId: laneId },
        include: { market: true, lane: true },
        orderBy: { businessName: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.shop.count({ where: { laneId: laneId } })
    ]);
    return { data, hasNextPage: skip + data.length < total };
  }


  async submitFeedback(data: { name: string; email: string; message: string }) {
    return this.prisma.feedback.create({
      data: {
        name: data.name,
        email: data.email,
        message: data.message,
      }
    });
  }
async getFeatured() {
    return this.prisma.vendorProfile.findMany({
      where: { featured: true },
      take: 6,
      include: {
        user: { 
          select: { 
            email: true,
            shop: {
              include: {
                market: true,
                lane: true
              }
            }
          } 
        },
      },
      orderBy: { 
        user: { updatedAt: 'desc' } 
      }
    });
  }
}