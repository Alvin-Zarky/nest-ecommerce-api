import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CreateProductDto,
  QueryProductDto,
  ReviewProductDto,
  UpdateProductDto,
} from './dto';
import { JwtPayload } from 'src/interface';

@Injectable()
export class ProductService {
  private readonly logger = new Logger(ProductService.name);
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ page, limit, searchName }: QueryProductDto) {
    const [results, meta] = await this.prisma.product
      .paginate({
        where: {
          brand: { contains: searchName, mode: 'insensitive' },
        },
        orderBy: { id: 'desc' },
      })
      .withPages({
        page,
        limit,
      });
    return {
      results,
      meta,
    };
  }

  async create(dto: CreateProductDto, user: JwtPayload) {
    const { images, ...rest } = dto;
    const product = await this.prisma.product.create({
      data: { ...rest, userId: user.id },
    });

    if (images?.length) {
      await this.prisma.image.createMany({
        data: images.map((url) => ({
          url,
          productId: product.id,
        })),
      });

      return { ...product, images };
    }

    return product;
  }

  async find(id: number) {
    return await this.prisma.product.findUniqueOrThrow({
      where: { id },
      select: {
        id: true,
        name: true,
        brand: true,
        category: true,
        description: true,
        price: true,
        stock: true,
        rating: true,
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        user: true,
        images: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async update(id: number, { images, ...dto }: UpdateProductDto) {
    const product = await this.prisma.product.findUniqueOrThrow({
      where: { id },
    });

    if (images?.length) {
      await this.prisma.image.deleteMany({ where: { productId: product.id } });
      await this.prisma.image.createMany({
        data: images.map((url) => ({
          url,
          productId: product.id,
        })),
      });
    }
    return await this.prisma.product.update({
      where: { id },
      data: { ...dto },
      select: {
        id: true,
        name: true,
        brand: true,
        category: true,
        description: true,
        price: true,
        stock: true,
        user: true,
        images: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async delete(id: number) {
    return await this.prisma.product.delete({
      where: { id },
    });
  }

  async review(productId: number, dto: ReviewProductDto, { id }: JwtPayload) {
    const { rating, comment } = dto;

    const review = await this.prisma.review.findFirst({
      where: { userId: id },
    });

    if (review) {
      throw new BadRequestException('Product already reviewed...!');
    }

    const data = await this.prisma.review.create({
      data: {
        rating,
        comment,
        productId,
        userId: id,
      },
      select: {
        id: true,
        rating: true,
        comment: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        product: {
          select: {
            id: true,
            name: true,
            brand: true,
            category: true,
            description: true,
            price: true,
            stock: true,
            reviews: true,
          },
        },
      },
    });

    await this.prisma.product.update({
      where: { id: productId },
      data: {
        rating:
          data.product.reviews.reduce((acc, item) => item.rating + acc, 0) /
          data.product.reviews.length,
      },
    });

    return data;
  }
}
