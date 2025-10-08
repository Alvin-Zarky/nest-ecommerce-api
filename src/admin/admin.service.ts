import { Injectable } from '@nestjs/common';
import { BaseQueryDto } from 'src/common';
import { ClsService } from 'src/module';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateOrderDto, UpdateUserDto } from './dto';
import * as bcryptjs from 'bcryptjs';
import { OrderStatus } from 'src/constant';

@Injectable()
export class AdminService {
  constructor(
    private readonly clsService: ClsService,
    private readonly prismaService: PrismaService,
  ) {}

  async fetchUsers({ page, limit, searchName }: BaseQueryDto) {
    const userId = this.clsService.userId;
    const [result, meta] = await this.prismaService.user
      .paginate({
        where: {
          name: { contains: searchName, mode: 'insensitive' },
          id: { not: userId },
        },
        orderBy: { id: 'desc' },
      })
      .withPages({
        page,
        limit,
      });

    return { result, meta };
  }

  async fetchUser(id: number) {
    const userId = this.clsService.userId;
    return await this.prismaService.user.findFirstOrThrow({
      where: {
        // id: {
        //   not: userId,
        // },
        id,
        NOT: { id: userId },
      },
      select: {
        id: true,
        name: true,
        email: true,
        isAdmin: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updateUser(id: number, dto: UpdateUserDto) {
    const { name, email, password } = dto;

    if (password) {
      const genSalt = await bcryptjs.genSalt(10);
      const hash = await bcryptjs.hash(password, genSalt);
      return await this.prismaService.user.update({
        where: { id },
        data: { password: hash },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    }

    return await this.prismaService.user.update({
      where: { id },
      data: { name, email },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async deleteUser(id: number) {
    return await this.prismaService.user.delete({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async fetchOrders({ page, limit, searchName }: BaseQueryDto) {
    const [result, meta] = await this.prismaService.order
      .paginate({
        where: {
          user: {
            name: { contains: searchName, mode: 'insensitive' },
          },
        },
        orderBy: { id: 'desc' },
        select: {
          id: true,
          paymentMethod: true,
          taxPrice: true,
          shippingPrice: true,
          totalPrice: true,
          paidAt: true,
          deliveredAt: true,
          createdAt: true,
          paymentResult: true,
          shippingAddress: true,
          orderItems: {
            select: {
              id: true,
              qty: true,
              product: true,
              order: true,
            },
          },
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      })
      .withPages({
        page,
        limit,
      });
    return { result, meta };
  }

  async updateOrder(id: number, { status }: UpdateOrderDto) {
    if (status === OrderStatus.PENDING) return;

    return await this.prismaService.order.update({
      where: { id },
      data: {
        deliveredAt: new Date(),
      },
      select: {
        id: true,
        paymentMethod: true,
        taxPrice: true,
        shippingPrice: true,
        totalPrice: true,
        paidAt: true,
        deliveredAt: true,
        createdAt: true,
        paymentResult: true,
        shippingAddress: true,
      },
    });
  }
}
