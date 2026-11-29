import { 
  Controller, 
  Post, 
  Patch, 
  Delete, 
  Body, 
  Req, 
  UseGuards, 
  HttpCode, 
  HttpStatus 
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBearerAuth, 
  ApiConflictResponse, 
  ApiNotFoundResponse 
} from '@nestjs/swagger';
import { ShopService } from './shop.service';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';

// Adjust these imports based on your authentication setup
import { RolesGuard } from '../common/guards/roles.guard';     
import { Roles } from '../auth/decorators/roles.decorator';  
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';

@ApiTags('api/v1/shops')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('VENDOR') 
@Controller('api/v1/shops')
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @Post('join-lane')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Join a lane by creating a shop profile' })
  @ApiResponse({ 
    status: 201, 
    description: 'The shop has been successfully created and attached to the lane.' 
  })
  @ApiConflictResponse({ 
    description: 'Conflict - The vendor already has a shop assigned.' 
  })
  async joinLane(@Req() req: any, @Body() createShopDto: CreateShopDto) {
    const vendorId = req.user.id; 
    return await this.shopService.joinLane(vendorId, createShopDto);
  }

  @Patch('my-shop')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update your shop business details' })
  @ApiResponse({ status: 200, description: 'Shop details successfully updated.' })
  @ApiNotFoundResponse({ description: 'Shop not found.' })
  async updateShop(
    @Req() req: any, 
    @Body() updateShopDto: UpdateShopDto
  ) {
    const vendorId = req.user.id; 
    return await this.shopService.updateShop(vendorId, updateShopDto);
  }

  @Delete('my-shop')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Leave the lane by deleting the shop profile' })
  @ApiResponse({ status: 200, description: 'Shop profile deleted and lane vacated.' })
  @ApiNotFoundResponse({ description: 'Shop not found.' })
  async leaveLane(@Req() req: any) {
    const vendorId = req.user.id;
    return await this.shopService.leaveLane(vendorId);
  }
}