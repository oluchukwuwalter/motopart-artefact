import { 
  Injectable, 
  ConflictException, 
  NotFoundException, 
  InternalServerErrorException 
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service'; 
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';

@Injectable()
export class ShopService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates a new shop profile and assigns the vendor to a lane.
   */
  async joinLane(vendorId: string, createShopDto: CreateShopDto) {
    try {
      const shop = await this.prisma.shop.create({
        data: {
          vendorId, 
          marketId: createShopDto.marketId,
          laneId: createShopDto.laneId,
          businessName: createShopDto.businessName,
          shopNumber: createShopDto.shopNumber,
          bizRegNum: createShopDto.bizRegNum,
          bizPhone: createShopDto.bizPhone,
          preferredContact: createShopDto.preferredContact,
          bizEmail: createShopDto.bizEmail,
        },
      });

      return shop;
    } catch (error) {
      if (error.code === 'P2002' && error.meta?.target?.includes('vendorId')) {
        throw new ConflictException('This vendor has already joined a lane and owns a shop.');
      }
      throw new InternalServerErrorException('Failed to create shop and join lane.');
    }
  }

  /**
   * Updates the vendor's shop details.
   */
  async updateShop(vendorId: string, updateShopDto: UpdateShopDto) {
    try {
      const shop = await this.prisma.shop.update({
        where: { vendorId },
        data: updateShopDto,
      });

      return shop;
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Shop profile not found. You must join a lane first.');
      }
      throw new InternalServerErrorException('Failed to update shop details.');
    }
  }

  /**
   * Deletes the shop profile, effectively removing the vendor from the lane.
   */
  async leaveLane(vendorId: string) {
    try {
      await this.prisma.shop.delete({
        where: { vendorId },
      });

      return { message: 'Successfully left the lane and removed shop profile.' };
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Shop profile not found or already removed.');
      }
      throw new InternalServerErrorException('Failed to leave the lane.');
    }
  }
}