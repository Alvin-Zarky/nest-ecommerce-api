import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UploadImageDto } from './dto';
import { FirebaseService } from 'src/module';

@Injectable()
export class ImageService {
  private readonly logger = new Logger(ImageService.name);
  constructor(
    private readonly prismaService: PrismaService,
    private readonly firebaseService: FirebaseService,
  ) {}

  async upload({ filePath }: UploadImageDto) {
    return await this.prismaService.image.create({
      data: {
        url: filePath,
        productId: 0,
      },
    });
  }
}
