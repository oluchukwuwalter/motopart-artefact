import { Body, Controller, Get, Param, Post, Query, ValidationPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PublicService } from './public.service';
import { SubmitFeedbackDto } from './dto/public.dto';

@ApiTags('Public Storefront')
@Controller('api/v1/public')
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @Get('categories')
  @ApiOperation({ summary: 'Get all active categories for the mega menu' })
  getCategories() {
    return this.publicService.getCategories();
  }

  @Get('categories/:categoryId/sub-categories')
  @ApiOperation({ summary: 'Get sub-categories for a specific category' })
  getSubCategories(@Param('categoryId') categoryId: string) {
    return this.publicService.getSubCategories(categoryId);
  }

  @Get('search')
  @ApiOperation({ summary: 'Global search for vendor inventory items' })
  searchInventory(@Query('q') query: string) {
    return this.publicService.searchInventory(query);
  }

  @Get('inventory/:id')
  @ApiOperation({ summary: 'Get full relational details of an inventory item for the modal' })
  getInventoryDetails(@Param('id') id: string) {
    return this.publicService.getInventoryDetails(id);
  }

  @Get('sub-categories/:id/products')
  @ApiOperation({ summary: 'Get a sub-category, its parent, and all active inventory items' })
  getSubCategoryProducts(@Param('id') subCategoryId: string) {
    return this.publicService.getSubCategoryProducts(subCategoryId);
  }
  @Get('shops/:id')
  @ApiOperation({ summary: 'Get full public profile and inventory for a vendor shop' })
  getShopProfile(@Param('id') shopId: string) {
    return this.publicService.getShopProfile(shopId);
  }


 @Post('feedback')
  @ApiOperation({ summary: 'Submit user feedback from the landing page' })
  submitFeedback(@Body(ValidationPipe) dto: SubmitFeedbackDto) { 
    return this.publicService.submitFeedback(dto);
  }

  @Get('featured-vendors')
  @ApiOperation({ summary: 'Get featured vendors for the storefront' })
  getFeatured() {
    return this.publicService.getFeatured();
  }


@Get('vendors')
async getVendors(
  @Query('search') search?: string,
  @Query('marketId') marketId?: string,
  @Query('categoryId') categoryId?: string,
  @Query('page') page?: string,
  @Query('limit') limit?: string,
) {
  return this.publicService.getVendors(
    search,
    marketId,
    categoryId,
    Number(page) || 1,
    Number(limit) || 12,
  );
}

  @Get('markets')
  async getAllMarkets(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.publicService.getMarkets(Number(page) || 1, Number(limit) || 10);
  }

  @Get('lanes/:marketId')
  async getLanes(@Param('marketId') marketId: string, @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.publicService.getLanesByMarket(marketId, Number(page) || 1, Number(limit) || 10);
  }

  @Get('shops/lane/:laneId')
  async getShopsInLane(@Param('laneId') laneId: string, @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.publicService.getShopsByLane(laneId, Number(page) || 1, Number(limit) || 10);
  }
}