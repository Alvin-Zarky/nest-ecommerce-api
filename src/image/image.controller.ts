import {
  Body,
  Controller,
  Post,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  // ApiExcludeController,
  ApiExcludeEndpoint,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ImageService } from './image.service';
import { BearerAuthGuard } from 'src/guard';
import { UploadImageDto } from './dto';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { Logger } from 'winston';
import { CloudinaryService, FirebaseService } from 'src/module';

@ApiTags('Image')
// @ApiExcludeController()
@ApiBearerAuth()
@Controller('image')
export class ImageController {
  private readonly logger = new Logger();
  constructor(
    private readonly firebaseService: FirebaseService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly imageService: ImageService,
  ) {}

  @UseGuards(BearerAuthGuard)
  @Post('upload-image')
  @ApiExcludeEndpoint()
  @ApiOperation({ summary: 'Upload your images' })
  @ApiResponse({ status: 201, description: 'Image uploaded successfully' })
  async uploadImage(@Body() dto: UploadImageDto) {
    return await this.imageService.upload(dto);
  }

  @UseGuards(BearerAuthGuard)
  @Post('firebase/post-image')
  @ApiOperation({ summary: 'Upload image to firebase' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Image uploaded to firebase' })
  @UseInterceptors(FileInterceptor('file'))
  async upload(@UploadedFile() file: Express.Multer.File) {
    return await this.firebaseService.upload(file);
  }

  @UseGuards(BearerAuthGuard)
  @Post('cloudinary/post-image')
  @ApiOperation({ summary: 'Upload image to cloudinary' })
  @ApiResponse({ status: 201, description: 'Image uploaded to cloudinary' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadCloud(@UploadedFile() file: Express.Multer.File) {
    return await this.cloudinaryService.upload(file);
  }

  @UseGuards(BearerAuthGuard)
  @Post('firebase/post-images')
  @ApiOperation({ summary: 'Upload multiple images to firebase' })
  @ApiResponse({ status: 201, description: 'Images uploaded to firebase' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: { type: 'array', items: { type: 'string', format: 'binary' } },
      },
    },
  })
  @UseInterceptors(FilesInterceptor('files'))
  async uploads(@UploadedFiles() files: Array<Express.Multer.File>) {
    return await this.firebaseService.uploads(files);
  }

  @UseGuards(BearerAuthGuard)
  @Post('cloudinary/post-images')
  @ApiOperation({ summary: 'Upload multiple images to cloudinary' })
  @ApiResponse({ status: 201, description: 'Images uploaded to cloudinary' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: { type: 'array', items: { type: 'string', format: 'binary' } },
      },
    },
  })
  @UseInterceptors(FilesInterceptor('files'))
  async uploadClouds(@UploadedFiles() files: Express.Multer.File[]) {
    return await this.cloudinaryService.uploads(files);
  }
}
