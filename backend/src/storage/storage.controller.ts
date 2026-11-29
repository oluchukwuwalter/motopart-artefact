import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UseGuards,
} from '@nestjs/common';

import { ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';

import { R2Service } from './r2.service';
import { CreateUploadUrlDto } from './dto/create-upload-url.dto';

@ApiBearerAuth()
@Controller('api/v1/storage')
@UseGuards(AuthGuard('jwt'))
export class StorageController {
  constructor(private readonly r2Service: R2Service) {}

  @Post('upload-url')
  @ApiBody({ type: CreateUploadUrlDto })
  async createUploadUrl(@Body() body: CreateUploadUrlDto) {
    const { fileName, contentType, folder } = body;

    if (!fileName || !contentType) {
      throw new BadRequestException(
        'fileName and contentType are required',
      );
    }

    if (!contentType.startsWith('image/')) {
      throw new BadRequestException(
        'Only image uploads are currently supported',
      );
    }

    return this.r2Service.createPresignedUploadUrl(
      fileName,
      contentType,
      folder || 'uploads',
    );
  }
}