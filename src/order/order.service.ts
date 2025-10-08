import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateOrderDto, PaymentResultDto } from './dto';
import { JwtPayload } from 'jsonwebtoken';
import { ClsService } from 'src/module';

@Injectable()
export class OrderService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly clsService: ClsService,
  ) {}

  async fetch(id: number) {
    const userId = this.clsService.userId;
    return await this.prismaService.order.findUniqueOrThrow({
      where: { id, userId },
      select: {
        id: true,
        paymentMethod: true,
        taxPrice: true,
        shippingPrice: true,
        totalPrice: true,
        paidAt: true,
        deliveredAt: true,
        createdAt: true,
        updatedAt: true,
        shippingAddress: {
          select: {
            id: true,
            address: true,
            city: true,
            postalCode: true,
            country: true,
          },
        },
        orderItems: {
          select: {
            id: true,
            qty: true,
            product: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async create(dto: CreateOrderDto) {
    const userId = this.clsService.userId;
    const {
      shippingAddress,
      orderItems,
      paymentMethod,
      taxPrice,
      shippingPrice,
      totalPrice,
    } = dto;
    return await this.prismaService.order.create({
      data: {
        paymentMethod,
        taxPrice,
        shippingPrice,
        totalPrice,
        shippingAddress: {
          create: { ...shippingAddress },
        },
        orderItems: {
          create: orderItems.map(({ qty, productId }) => ({
            qty,
            productId,
          })),
        },
        userId,
      },
      include: {
        shippingAddress: true,
        orderItems: true,
        user: true,
      },
    });
  }

  async payOrder(id: number, { status }: PaymentResultDto, user: JwtPayload) {
    await this.prismaService.order.findUniqueOrThrow({
      where: { id, userId: user.id },
    });

    return await this.prismaService.order.update({
      where: { id },
      data: {
        paymentResult: {
          create: { status, userId: user.id },
        },
        paidAt: new Date(),
      },
    });
  }
}
