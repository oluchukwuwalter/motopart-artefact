import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  ValidationPipe,
  Delete,
  Patch,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { AdminTaxonomyService } from './admin-taxonomy.service';

import {
  CreateMarketDto,
  CreateLaneDto,
  CreateCategoryDto,
  CreateSubCategoryDto,
  CreateGlobalItemDto,
} from './dto/admin-taxonomy.dto';

import { CreateGlobalItemImageDto } from './dto/global-item-image.dto';
import { UpdateGlobalItemImageDto } from './dto/update-global-item-image.dto';

@ApiTags('Taxonomy (Admin CRUD)')
@Controller('api/v1/adminTaxonomy')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPERADMIN, Role.MARKETADMIN)
@ApiBearerAuth()
export class AdminTaxonomyController {
  constructor(
    private readonly taxonomyService: AdminTaxonomyService,
  ) {}

  // ==========================================
  // MARKETS
  // ==========================================

  @Get('markets')
  @Roles(Role.SUPERADMIN, Role.MARKETADMIN, Role.VENDOR)
  @ApiOperation({ summary: 'Get all markets' })
  getMarkets() {
    return this.taxonomyService.getMarkets();
  }

  @Post('markets')
  @ApiOperation({ summary: 'Create a market' })
  createMarket(
    @Body(ValidationPipe) dto: CreateMarketDto,
  ) {
    return this.taxonomyService.createMarket(dto);
  }

  @Patch('markets/:id')
  @ApiOperation({ summary: 'Update a market' })
  updateMarket(
    @Param('id') id: string,
    @Body(ValidationPipe) dto: CreateMarketDto,
  ) {
    return this.taxonomyService.updateMarket(id, dto);
  }

  @Delete('markets/:id')
  @ApiOperation({ summary: 'Delete a market' })
  deleteMarket(@Param('id') id: string) {
    return this.taxonomyService.deleteMarket(id);
  }

  // ==========================================
  // LANES
  // ==========================================

  @Get('markets/:marketId/lanes')
  @Roles(Role.SUPERADMIN, Role.MARKETADMIN, Role.VENDOR)
  @ApiOperation({ summary: 'Get lanes for a specific market' })
  getLanesByMarket(@Param('marketId') marketId: string) {
    return this.taxonomyService.getLanesByMarket(marketId);
  }

  @Post('markets/:marketId/lanes')
  @ApiOperation({ summary: 'Create a lane' })
  createLane(
    @Param('marketId') mId: string,
    @Body(ValidationPipe) dto: CreateLaneDto,
  ) {
    return this.taxonomyService.createLane(mId, dto);
  }

  @Patch('lanes/:id')
  @ApiOperation({ summary: 'Update a lane' })
  updateLane(
    @Param('id') id: string,
    @Body(ValidationPipe) dto: CreateLaneDto,
  ) {
    return this.taxonomyService.updateLane(id, dto);
  }

  @Delete('lanes/:id')
  @ApiOperation({ summary: 'Delete a lane' })
  deleteLane(@Param('id') id: string) {
    return this.taxonomyService.deleteLane(id);
  }

  // ==========================================
  // CATEGORIES
  // ==========================================

  @Get('categories')
  @Roles(Role.SUPERADMIN, Role.MARKETADMIN, Role.VENDOR)
  @ApiOperation({ summary: 'Get all standard categories' })
  getCategories() {
    return this.taxonomyService.getCategories();
  }

  @Post('categories')
  @ApiOperation({ summary: 'Create standard category' })
  createCategory(
    @Body(ValidationPipe) dto: CreateCategoryDto,
  ) {
    return this.taxonomyService.createCategory(dto);
  }

  @Patch('categories/:id')
  @ApiOperation({ summary: 'Update standard category' })
  updateCategory(
    @Param('id') id: string,
    @Body(ValidationPipe) dto: CreateCategoryDto,
  ) {
    return this.taxonomyService.updateCategory(id, dto);
  }

  @Delete('categories/:id')
  @ApiOperation({ summary: 'Delete standard category' })
  deleteCategory(@Param('id') id: string) {
    return this.taxonomyService.deleteCategory(id);
  }

  // ==========================================
  // SUB-CATEGORIES
  // ==========================================

  @Get('categories/:categoryId/sub-categories')
  @Roles(Role.SUPERADMIN, Role.MARKETADMIN, Role.VENDOR)
  @ApiOperation({ summary: 'Get sub-categories for a category' })
  getSubCategoriesByCategory(
    @Param('categoryId') categoryId: string,
  ) {
    return this.taxonomyService.getSubCategoriesByCategory(categoryId);
  }

  @Post('categories/:categoryId/sub-categories')
  @ApiOperation({ summary: 'Create sub-category' })
  createSubCategory(
    @Param('categoryId') cId: string,
    @Body(ValidationPipe) dto: CreateSubCategoryDto,
  ) {
    return this.taxonomyService.createSubCategory(cId, dto);
  }

  @Patch('sub-categories/:id')
  @ApiOperation({ summary: 'Update sub-category' })
  updateSubCategory(
    @Param('id') id: string,
    @Body(ValidationPipe) dto: CreateSubCategoryDto,
  ) {
    return this.taxonomyService.updateSubCategory(id, dto);
  }

  @Delete('sub-categories/:id')
  @ApiOperation({ summary: 'Delete sub-category' })
  deleteSubCategory(@Param('id') id: string) {
    return this.taxonomyService.deleteSubCategory(id);
  }

  // ==========================================
  // GLOBAL ITEMS
  // ==========================================

  @Get('sub-categories/:subCategoryId/global-items')
  @Roles(Role.SUPERADMIN, Role.MARKETADMIN, Role.VENDOR)
  @ApiOperation({ summary: 'Get global items for a sub-category' })
  getGlobalItemsBySubCategory(
    @Param('subCategoryId') subCategoryId: string,
  ) {
    return this.taxonomyService.getGlobalItemsBySubCategory(
      subCategoryId,
    );
  }

  @Post('sub-categories/:subCategoryId/global-items')
  @ApiOperation({ summary: 'Create global item' })
  createGlobalItem(
    @Param('subCategoryId') sId: string,
    @Body(ValidationPipe) dto: CreateGlobalItemDto,
  ) {
    return this.taxonomyService.createGlobalItem(sId, dto);
  }

  @Patch('global-items/:id')
  @ApiOperation({ summary: 'Update global item' })
  updateGlobalItem(
    @Param('id') id: string,
    @Body(ValidationPipe) dto: CreateGlobalItemDto,
  ) {
    return this.taxonomyService.updateGlobalItem(id, dto);
  }

  @Delete('global-items/:id')
  @ApiOperation({ summary: 'Delete global item' })
  deleteGlobalItem(@Param('id') id: string) {
    return this.taxonomyService.deleteGlobalItem(id);
  }

    // ==========================================
  // GLOBAL ITEM IMAGES
  // ==========================================

  @Get('global-items/:globalItemId/images')
  @Roles(Role.SUPERADMIN, Role.MARKETADMIN)
  @ApiOperation({ summary: 'Get images for a global item' })
  getGlobalItemImages(
    @Param('globalItemId') globalItemId: string,
  ) {
    return this.taxonomyService.getGlobalItemImages(globalItemId);
  }

  @Post('global-items/:globalItemId/images')
  @Roles(Role.SUPERADMIN)
  @ApiOperation({ summary: 'Add image to a global item' })
  createGlobalItemImage(
    @Param('globalItemId') globalItemId: string,
    @Body(ValidationPipe) dto: CreateGlobalItemImageDto,
  ) {
    return this.taxonomyService.createGlobalItemImage(
      globalItemId,
      dto,
    );
  }

  @Patch('global-items/:globalItemId/images/:imageId')
  @Roles(Role.SUPERADMIN)
  @ApiOperation({ summary: 'Update global item image' })
  updateGlobalItemImage(
    @Param('globalItemId') globalItemId: string,
    @Param('imageId') imageId: string,
    @Body(ValidationPipe) dto: UpdateGlobalItemImageDto,
  ) {
    return this.taxonomyService.updateGlobalItemImage(
      globalItemId,
      imageId,
      dto,
    );
  }

  @Delete('global-items/:globalItemId/images/:imageId')
  @Roles(Role.SUPERADMIN)
  @ApiOperation({ summary: 'Delete global item image' })
  deleteGlobalItemImage(
    @Param('globalItemId') globalItemId: string,
    @Param('imageId') imageId: string,
  ) {
    return this.taxonomyService.deleteGlobalItemImage(
      globalItemId,
      imageId,
    );
  }
}