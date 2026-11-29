import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { GeneralTaxonomyService } from './general-taxonomy.service';

@ApiTags('Taxonomy (General Taxonomy)')
@Controller('api/v1/generalTaxonomy')
export class GeneralTaxonomyController {

  constructor(private readonly generaltaxonomyService: GeneralTaxonomyService) {}

  // ==========================================
  // MARKETS
  // ==========================================
  @Get('markets')
  @ApiOperation({ summary: 'Public: List all active markets' })
  getAllMarkets() { return this.generaltaxonomyService.getAllMarkets(); }

  // ==========================================
  // LANES
  // ==========================================

  @Get('markets/:marketId/lanes')
  @ApiOperation({ summary: 'Public: List lanes by market' })
  getLanesByMarket(@Param('marketId') marketId: string) { return this.generaltaxonomyService.getLanesByMarket(marketId); }

  // ==========================================
  // CATEGORIES
  // ==========================================
  @Get('categories')
getCategories() {
  return this.generaltaxonomyService.getCategories();
}

  // ==========================================
  // SUB-CATEGORIES
  // ==========================================
 @Get('categories/:categoryId/sub-categories')
   @ApiOperation({ summary: 'Retrieve all sub-categories under a Category' })
   getSubCategoriesByCategories(@Param('categoryId') categoryId: string) { return this.generaltaxonomyService.getSubCategoriesByCategory(categoryId); }

  // ==========================================
  // ITEMS
  // ==========================================

  @Get('sub-categories/:subCategoryId/items')
   @ApiOperation({ summary: 'Retrieve all Items in a sub-category' })
  getAllItemsBySubcategory(@Param('subCategoryId') subCategoryId: string) { return this.generaltaxonomyService.getAllItemsBySubcategory(subCategoryId); }
}