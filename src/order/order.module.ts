import { Module } from '@nestjs/common';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { APP_GUARD } from '@nestjs/core';
import { BearerAuthGuard } from 'src/guard';

@Module({
  controllers: [OrderController],
  providers: [
    OrderService,
    {
      provide: APP_GUARD,
      useClass: BearerAuthGuard,
    },
  ],
})
export class OrderModule {}
