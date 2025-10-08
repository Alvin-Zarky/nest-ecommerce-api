import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  constructor(private readonly configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: this.configService.get<string>('CLOUDINARY_API_KEY'),
      api_secret: this.configService.get<string>('CLOUDINARY_API_SECRET'),
    });
  }

  async upload(file: Express.Multer.File): Promise<UploadApiResponse> {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    const imgBase64 = file.buffer.toString('base64');
    const dataUri = `data:text/plain;base64,${imgBase64}`;

    return await cloudinary.uploader.upload(dataUri, {
      folder: 'nest-ecommerce',
      resource_type: 'auto',
    });
  }

  async uploads(
    files: Array<Express.Multer.File>,
  ): Promise<UploadApiResponse[]> {
    if (!files || !files.length) {
      throw new BadRequestException('Files are required');
    }
    return await Promise.all(files.map((file) => this.upload(file)));
  }
}
