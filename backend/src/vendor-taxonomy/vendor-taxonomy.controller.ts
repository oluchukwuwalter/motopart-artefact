import {
  Controller,
  Post,
  Body,
  UseGuards,
  ValidationPipe,
  Req,
  Get,
  Delete,
  Param,
  Patch,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

import {
  CreateShopDto,
  JoinCategoriesDto,
  JoinSubCategoriesDto,
  AddInventoryItemDto,
  UpdateInventoryItemDto,
  UpdateShopLocationDto,
} from './dto/vendor-taxonomy.dto';

import { VendorOnboardingService } from './vendor-taxonomy.service';

@ApiTags('Vendor Onboarding')
@Controller('api/v1/vendor')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.VENDOR)
@ApiBearerAuth()
export class VendorOnboardingController {
  constructor(
    private readonly vendorService: VendorOnboardingService,
  ) {}

  // ==========================================
  // PROFILE
  // ==========================================

  @Get('profile')
  @ApiOperation({
    summary: 'Vendor: Get complete shop and inventory profile',
  })
  async getVendorProfile(@Req() req: any) {
    const userId = req.user.id;

    return this.vendorService.getVendorProfile(userId);
  }

  // ==========================================
  // SHOP
  // ==========================================

  @Post('shop')
  @ApiOperation({
    summary: 'Vendor: Create or update shop details',
  })
  async createOrUpdateShop(
    @Req() req: any,
    @Body(ValidationPipe) dto: CreateShopDto,
  ) {
    const userId = req.user.id;

    return this.vendorService.upsertShop(userId, dto);
  }

  /**
   * Explicit location-only update.
   *
   * Changes only:
   *   Shop.marketId
   *   Shop.laneId
   *
   * It does not modify inventory.
   */
  @Patch('shop/location')
  @ApiOperation({
    summary: 'Vendor: Change market and lane without affecting inventory',
  })
  async updateShopLocation(
    @Req() req: any,
    @Body(ValidationPipe) dto: UpdateShopLocationDto,
  ) {
    const userId = req.user.id;

    return this.vendorService.updateShopLocation(
      userId,
      dto,
    );
  }

  // ==========================================
  // LEGACY / OPTIONAL SHOP CATALOGUE SELECTIONS
  // ==========================================

  @Post('shop/categories')
  @ApiOperation({
    summary: 'Vendor: Join taxonomy categories',
  })
  async joinCategories(
    @Req() req: any,
    @Body(ValidationPipe) dto: JoinCategoriesDto,
  ) {
    const userId = req.user.id;

    return this.vendorService.joinCategories(
      userId,
      dto.categoryIds,
    );
  }

  @Delete('shop/categories/:categoryId')
  @ApiOperation({
    summary: 'Vendor: Remove a category',
  })
  async removeCategory(
    @Req() req: any,
    @Param('categoryId') categoryId: string,
  ) {
    const userId = req.user.id;

    return this.vendorService.deleteCategory(
      userId,
      categoryId,
    );
  }

  @Post('shop/sub-categories')
  @ApiOperation({
    summary: 'Vendor: Join taxonomy sub-categories',
  })
  async joinSubCategories(
    @Req() req: any,
    @Body(ValidationPipe) dto: JoinSubCategoriesDto,
  ) {
    const userId = req.user.id;

    return this.vendorService.joinSubCategories(
      userId,
      dto.subCategoryIds,
    );
  }

  @Delete('shop/sub-categories/:subCategoryId')
  @ApiOperation({
    summary: 'Vendor: Remove a sub-category',
  })
  async removeSubCategory(
    @Req() req: any,
    @Param('subCategoryId') subCategoryId: string,
  ) {
    const userId = req.user.id;

    return this.vendorService.deleteSubCategory(
      userId,
      subCategoryId,
    );
  }

  // ==========================================
  // INVENTORY
  // ==========================================

  @Post('inventory')
  @ApiOperation({
    summary: 'Vendor: Add inventory listing',
  })
  async addInventoryItem(
    @Req() req: any,
    @Body(ValidationPipe) dto: AddInventoryItemDto,
  ) {
    const userId = req.user.id;

    return this.vendorService.addInventoryItem(
      userId,
      dto,
    );
  }

  @Patch('inventory/:id')
  @ApiOperation({
    summary: 'Vendor: Edit inventory listing',
  })
  async updateInventoryItem(
    @Req() req: any,
    @Param('id') inventoryId: string,
    @Body(ValidationPipe) dto: UpdateInventoryItemDto,
  ) {
    const userId = req.user.id;

    return this.vendorService.updateInventoryItem(
      userId,
      inventoryId,
      dto,
    );
  }

  @Delete('inventory/:id')
  @ApiOperation({
    summary: 'Vendor: Delete inventory listing',
  })
  async removeInventoryItem(
    @Req() req: any,
    @Param('id') inventoryId: string,
  ) {
    const userId = req.user.id;

    return this.vendorService.deleteInventoryItem(
      userId,
      inventoryId,
    );
  }

  // ==========================================
  // SHOP REMOVAL
  // ==========================================

  @Delete('shop')
  @ApiOperation({
    summary: 'Vendor: Remove shop and related data',
  })
  async removeShop(@Req() req: any) {
    const userId = req.user.id;

    return this.vendorService.deleteShop(userId);
  }
}