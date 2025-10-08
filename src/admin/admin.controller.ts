import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BearerAuthGuard } from 'src/guard';
import { AdminService } from './admin.service';
import { BaseQueryDto } from 'src/common';
import { Roles } from 'src/decorator';
import { Role } from 'src/constant/role.const';
import { UpdateOrderDto, UpdateUserDto } from './dto';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  @Roles(Role.ADMIN)
  // @Roles('admin')
  // @PermissionCheck(['admin', 'super-admin'])
  @ApiResponse({ status: 201, description: 'Successfully fetched all users' })
  @ApiOperation({ summary: 'Fetch All Users...' })
  async fetchUsers(@Query() dto: BaseQueryDto) {
    return await this.adminService.fetchUsers(dto);
  }

  @Get('users/:id')
  @Roles(Role.ADMIN)
  // @Roles('admin')
  // @PermissionCheck(['admin'])
  @ApiParam({ name: 'id', type: Number, description: 'User ID' })
  @ApiResponse({ status: 201, description: 'Successfully fetched a user' })
  @ApiOperation({ summary: 'Fetch a single user...' })
  async fetchUser(@Param('id', ParseIntPipe) id: number) {
    return await this.adminService.fetchUser(id);
  }

  @Put('users/:id')
  @Roles(Role.ADMIN)
  @ApiResponse({
    status: 200,
    description: 'Successfully updated user password',
  })
  @ApiOperation({ summary: 'Update user profile & password...' })
  async updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
  ) {
    return await this.adminService.updateUser(id, dto);
  }

  @Delete('users/:id')
  @Roles(Role.ADMIN)
  @ApiResponse({ status: 200, description: 'Successfully delete user....' })
  @ApiOperation({ summary: 'Delete user...' })
  async deleteUser(@Param('id', ParseIntPipe) id: number) {
    return await this.adminService.deleteUser(id);
  }

  @Get('orders')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Fetch all users orders...' })
  @ApiResponse({ status: 200, description: 'Successfully fetched all orders' })
  async fetchOrders(@Query() dto: BaseQueryDto) {
    return await this.adminService.fetchOrders(dto);
  }

  @Put('orders/:id')
  @Roles(Role.ADMIN)
  @ApiParam({ name: 'id', type: Number, description: 'Order ID' })
  @ApiResponse({ status: 200, description: 'Successfully updated an order' })
  @ApiOperation({ summary: 'Mark user ordered...' })
  async updateOrder(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrderDto,
  ) {
    return await this.adminService.updateOrder(id, dto);
  }
}
