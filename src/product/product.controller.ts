import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ProductService } from './product.service';
import {
  CreateProductDto,
  QueryProductDto,
  ReviewProductDto,
  UpdateProductDto,
} from './dto';
import { User } from 'src/decorator';
import type { JwtPayload } from 'src/interface';
import { BearerAuthGuard } from 'src/guard';

@ApiTags('Product')
@ApiBearerAuth()
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @UseGuards(BearerAuthGuard)
  @Get()
  @ApiOperation({ summary: 'Fetch all products' })
  @ApiResponse({ status: 200, description: 'List of products' })
  async fetchProducts(@Query() dto: QueryProductDto) {
    return await this.productService.findAll(dto);
  }

  @UseGuards(BearerAuthGuard)
  @Get(':id')
  @ApiOperation({ summary: 'Fetch a single product by ID' })
  @ApiResponse({ status: 200, description: 'Product details' })
  async fetchProduct(@Param('id', ParseIntPipe) id: number) {
    return await this.productService.find(id);
  }

  @UseGuards(BearerAuthGuard)
  @ApiOperation({ summary: 'Create a new product' })
  @ApiResponse({ status: 201, description: 'Product created' })
  @Post()
  async createProduct(@Body() dto: CreateProductDto, @User() user: JwtPayload) {
    return await this.productService.create(dto, user);
  }

  @UseGuards(BearerAuthGuard)
  @ApiOperation({ summary: 'Update an existing product' })
  @ApiResponse({ status: 200, description: 'Product updated' })
  @Put(':id')
  async updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    return await this.productService.update(id, dto);
  }

  @UseGuards(BearerAuthGuard)
  @ApiOperation({ summary: 'Delete a product' })
  @ApiResponse({ status: 200, description: 'Product deleted' })
  @Delete(':id')
  async deleteProduct(@Param('id', ParseIntPipe) id: number) {
    await this.productService.delete(id);
  }

  @UseGuards(BearerAuthGuard)
  @ApiOperation({ summary: 'Create a product review' })
  @ApiResponse({ status: 201, description: 'Review created' })
  @Post(':id/review')
  async createProductReview(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReviewProductDto,
    @User() user: JwtPayload,
  ) {
    return await this.productService.review(id, dto, user);
  }
}
