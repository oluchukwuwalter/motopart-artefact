import { IsInt, IsUUID, Min } from 'class-validator';

export class AddToCartDto {
  @IsUUID()
  inventoryId: string;

  @IsInt()
  @Min(1)
  quantity: number;
}