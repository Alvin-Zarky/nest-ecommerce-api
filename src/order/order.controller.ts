import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  // UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { OrderService } from './order.service';
import { CreateOrderDto, PaymentResultDto } from './dto';
import { Logger } from 'winston';
import { User } from 'src/decorator';
import type { JwtPayload } from 'src/interface';
// import { BearerAuthGuard } from 'src/guard';

@ApiTags('Order')
@ApiBearerAuth()
// @UseGuards(BearerAuthGuard)
@Controller('orders')
export class OrderController {
  private readonly logger = new Logger();
  constructor(private readonly orderService: OrderService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Fetch single order' })
  @ApiResponse({ status: 200, description: 'Order details' })
  async fetch(@Param('id', ParseIntPipe) id: number) {
    return await this.orderService.fetch(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new order' })
  @ApiResponse({ status: 201, description: 'Order created' })
  async create(@Body() dto: CreateOrderDto) {
    return await this.orderService.create(dto);
  }

  @Put(':id/pay')
  @ApiOperation({ summary: 'Update order to paid' })
  @ApiResponse({ status: 200, description: 'Order paid' })
  async payOrder(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: PaymentResultDto,
    @User() user: JwtPayload,
  ) {
    return await this.orderService.payOrder(id, dto, user);
  }
}
