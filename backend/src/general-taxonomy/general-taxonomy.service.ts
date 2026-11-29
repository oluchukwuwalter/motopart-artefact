import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GeneralTaxonomyService {
  constructor(private prisma: PrismaService) {}

  // ==========================================
  // MARKETS
  // ==========================================
  async getAllMarkets() {
    return this.prisma.market.findMany({
      where: { status: 'active' },
      orderBy: { name: 'asc' },
    });
  }

  // ==========================================
  // LANES
  // ==========================================
  async getLanesByMarket(marketId: string) {
    const market = await this.prisma.market.findUnique({ where: { id: marketId } });
    if (!market) throw new NotFoundException('Market not found');
    
    return this.prisma.lane.findMany({
      where: { marketId, status: 'active' },
      orderBy: { name: 'asc' },
    });
  }

  // ==========================================
  // CATEGORIES
  // ==========================================
  async getCategories() {
  return this.prisma.category.findMany({
    where: { status: 'active' },
    orderBy: { name: 'asc' },
  });
}

  // ==========================================
  // SUB-CATEGORIES
  // ==========================================
  async getSubCategoriesByCategory(categoryId: string) {
    const category = await this.prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) throw new NotFoundException('Category not found');

    return this.prisma.subCategory.findMany({
      where: { categoryId, status: 'active' },
      orderBy: { name: 'asc' },
    });
  }

  // ==========================================
  // ITEMS (GLOBAL CATALOG)
  // ==========================================
  async getAllItemsBySubcategory(subCategoryId: string) {
    const subCategory = await this.prisma.subCategory.findUnique({ where: { id: subCategoryId } });
    if (!subCategory) throw new NotFoundException('Sub-category not found');

    return this.prisma.globalItem.findMany({
      where: { subCategoryId },
      orderBy: { name: 'asc' },
    });
  }
}