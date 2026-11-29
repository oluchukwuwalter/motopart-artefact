import { Injectable, InternalServerErrorException } from '@nestjs/common';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';
import path from 'path';

@Injectable()
export class R2Service {
  private readonly client: S3Client;
  private readonly bucketName: string;
  private readonly publicUrl: string;

  constructor() {
    const accountId = process.env.R2_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

    this.bucketName = process.env.R2_BUCKET_NAME || 'motopartng-media';
    this.publicUrl = (
      process.env.R2_PUBLIC_URL || 'https://media.motopartng.com'
    ).replace(/\/$/, '');

    if (!accountId || !accessKeyId || !secretAccessKey) {
      throw new Error(
        'R2_ACCOUNT_ID, R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY are required',
      );
    }

    this.client = new S3Client({
     region: 'auto',
     endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
     credentials: {
     accessKeyId,
     secretAccessKey,
   },
     requestChecksumCalculation: 'WHEN_REQUIRED',
     responseChecksumValidation: 'WHEN_REQUIRED',
  });
  }

  async createPresignedUploadUrl(
    fileName: string,
    contentType: string,
    folder = 'uploads',
  ) {
    try {
      const safeName = path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, '-');
      const extension = path.extname(safeName);
      const baseName = path.basename(safeName, extension);

      const objectKey = `${folder}/${randomUUID()}-${baseName}${extension}`;

      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: objectKey,
        ContentType: contentType,
      });

      const uploadUrl = await getSignedUrl(this.client, command, {
        expiresIn: 900,
      });

      return {
        uploadUrl,
        objectKey,
        publicUrl: `${this.publicUrl}/${objectKey}`,
        expiresIn: 900,
      };
    } catch (error) {
      console.error('R2 presigned URL error:', error);
      throw new InternalServerErrorException(
        'Unable to create R2 upload URL',
      );
    }
  }

  async headObject(objectKey: string) {
    try {
      return await this.client.send(
        new HeadObjectCommand({
          Bucket: this.bucketName,
          Key: objectKey,
        }),
      );
    } catch (error) {
      console.error('R2 head object error:', error);
      return null;
    }
  }

  async deleteObject(objectKey: string) {
    try {
      await this.client.send(
        new DeleteObjectCommand({
          Bucket: this.bucketName,
          Key: objectKey,
        }),
      );

      return {
        message: 'Object deleted successfully',
        objectKey,
      };
    } catch (error) {
      console.error('R2 delete error:', error);
      throw new InternalServerErrorException(
        'Unable to delete R2 object',
      );
    }
  }
}