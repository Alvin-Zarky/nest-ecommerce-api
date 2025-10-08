import { Body, Controller, Get, Post, Put, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  ChangePasswordDto,
  GeneratedPasswordDto,
  LoginUserDto,
  RegisterUserDto,
  UpdateProfileDto,
  UserResponseDto,
} from './dto';
import { BasicAuthGuard, BearerAuthGuard } from 'src/guard';
import { Public, User } from 'src/decorator';
import type { JwtPayload } from 'src/interface';

@ApiTags('Auth')
@ApiBasicAuth()
@ApiBearerAuth()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @UseGuards(BasicAuthGuard)
  @Post('login')
  @ApiOperation({ summary: 'All type user login' })
  @ApiResponse({ status: 201, description: 'Authorized' })
  async login(@Body() dto: LoginUserDto) {
    return await this.authService.loginUser(dto);
  }

  @Public()
  @UseGuards(BasicAuthGuard)
  @Post('register')
  @ApiOperation({ summary: 'User registration' })
  @ApiResponse({ status: 201, description: 'User registered' })
  async register(@Body() dto: RegisterUserDto) {
    return await this.authService.createUser(dto);
  }

  @UseGuards(BearerAuthGuard)
  @Get('profile')
  @ApiOperation({ summary: 'Get user profile' })
  @ApiResponse({ status: 200, description: 'User profile' })
  async profile(
    @User() user: JwtPayload,
  ): Promise<UserResponseDto | undefined> {
    return await this.authService.profile(user);
  }

  @UseGuards(BearerAuthGuard)
  @Put('update-profile')
  @ApiOperation({ summary: 'Update user profile' })
  @ApiResponse({ status: 200, description: 'Profile updated' })
  updateProfile(@Body() dto: UpdateProfileDto, @User() user: JwtPayload) {
    return this.authService.updateProfile(dto, user);
  }

  @Post('change-password')
  @ApiOperation({ summary: 'Change user password' })
  @ApiResponse({ status: 200, description: 'Password changed' })
  async changePassword(
    @Body() dto: ChangePasswordDto,
    @User() user: JwtPayload,
  ) {
    return await this.authService.changePassword(dto, user);
  }

  @Post('generated-password')
  @ApiOperation({ summary: 'Generate password' })
  @ApiResponse({ status: 200, description: 'Generated password' })
  async generatedPassword(@Body() dto: GeneratedPasswordDto) {
    return await this.authService.generatePassword(dto);
  }

  @Post('logout')
  @ApiOperation({ summary: 'User logout' })
  @ApiResponse({ status: 200, description: 'Logged out' })
  logout() {
    return undefined;
  }

  @UseGuards(BearerAuthGuard)
  @Get('user-order')
  @ApiOperation({ summary: 'Get user orders' })
  @ApiResponse({ status: 200, description: 'User orders' })
  async userOrder(@User() user: JwtPayload) {
    return await this.authService.fetchUserOrder(user);
  }
}
