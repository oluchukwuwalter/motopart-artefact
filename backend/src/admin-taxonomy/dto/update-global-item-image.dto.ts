import { PartialType } from "@nestjs/swagger";
import { CreateGlobalItemImageDto } from "./global-item-image.dto";

export class UpdateGlobalItemImageDto extends PartialType(
  CreateGlobalItemImageDto,
) {}