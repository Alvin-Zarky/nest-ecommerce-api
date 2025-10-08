import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from 'generated/prisma/client';
import { pagination } from 'prisma-extension-pagination';

export function getPrismaClientType() {
  return new PrismaClient().$extends(pagination());
}

export function getExtendedClient() {
  const client = () => {
    const prisma = new PrismaClient({
      log: ['query', 'error'],
      errorFormat: 'minimal',
    }).$extends(pagination());

    return prisma;
  };

  return class {
    constructor() {
      return client();
    }
  } as new () => ReturnType<typeof getPrismaClientType>;
}

@Injectable()
export class PrismaService
  extends getExtendedClient()
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
