import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ChangePasswordDto,
  GeneratedPasswordDto,
  LoginUserDto,
  RegisterUserDto,
  UpdateProfileDto,
  UserResponseDto,
} from './dto';
import * as jsonwebtoken from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcryptjs from 'bcryptjs';
import type { JwtPayload } from 'src/interface';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    private readonly configService: ConfigService,
    private readonly prismaService: PrismaService,
  ) {}

  async createUser({ name, email, password }: RegisterUserDto) {
    const existingName = await this.prismaService.user.findUnique({
      where: { name },
    });
    if (existingName) {
      throw new BadRequestException('Username is already existed...');
    }

    const existingEmail = await this.prismaService.user.findUnique({
      where: { email },
    });

    if (existingEmail) {
      throw new BadRequestException('Email is already existed...');
    }

    const genSalt = await bcryptjs.genSalt(10);
    const hash = await bcryptjs.hash(password, genSalt);

    const user = await this.prismaService.user.create({
      data: {
        name,
        email,
        password: hash,
      },
    });

    const accessToken = this.generateJwt(name, user.id);

    return {
      accessToken,
      refreshToken: accessToken,
    };
  }

  async loginUser({ email, password }: LoginUserDto) {
    const user = await this.prismaService.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Email user not found...');
    }

    if (password && (await bcryptjs.compare(password, user.password))) {
      const token = this.generateJwt(user.name, user.id);
      return {
        accessToken: token,
        refreshToken: token,
      };
    }

    throw new UnauthorizedException('Password does not match...');
  }

  async profile(user: JwtPayload): Promise<UserResponseDto | undefined> {
    const data = await this.prismaService.user.findUnique({
      where: { id: user.id },
    });
    return new UserResponseDto(data ?? {});
  }

  async updateProfile(
    { name, email }: UpdateProfileDto,
    { id }: JwtPayload,
  ): Promise<UserResponseDto> {
    this.logger.log(`User ID: ${id}, Name: ${name}, Email: ${email}`);
    return new UserResponseDto(
      await this.prismaService.user.update({
        where: { id },
        data: { name, email },
      }),
    );
  }

  async changePassword(dto: ChangePasswordDto, { id }: JwtPayload) {
    const { currentPassword, password } = dto;

    const user = await this.prismaService.user.findFirstOrThrow({
      where: { id },
    });

    if (!(await bcryptjs.compare(currentPassword, user.password))) {
      throw new BadRequestException('Current password does not match...');
    }

    await this.prismaService.user.update({
      where: { id },
      data: {
        password: await bcryptjs.hash(password, await bcryptjs.genSalt(10)),
      },
    });
  }

  async generatePassword({ password }: GeneratedPasswordDto) {
    return await bcryptjs.hash(password, await bcryptjs.genSalt(10));
  }

  async fetchUserOrder(user: JwtPayload) {
    return await this.prismaService.order.findMany({
      where: { userId: user.id },
      include: {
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

  private generateJwt(name: string, id: number) {
    return jsonwebtoken.sign(
      {
        id,
        name,
      },
      this.configService.get<string>('JWT_TOKEN_KEY') || 'default',
      { expiresIn: 30 * 24 * 60 * 60 * 1000 },
    );
  }
}
