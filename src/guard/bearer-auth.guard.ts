import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as jsonwebtoken from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from 'src/interface';
import { ClsService } from 'src/module';
import { Reflector } from '@nestjs/core';
import { Public, RoleKey } from 'src/decorator';

@Injectable()
export class BearerAuthGuard implements CanActivate {
  private readonly logger = new Logger(BearerAuthGuard.name);
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly clsService: ClsService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest();

    const isPublic = this.reflector.getAllAndOverride<boolean>(Public, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    const header = request.headers.authorization;

    if (!header || !header.startsWith('Bearer')) {
      throw new UnauthorizedException('Missing Authorization Bearer Header');
    }

    const token = <string>header.split(' ')[1];
    if (!token) {
      throw new UnauthorizedException('Missing Authorization Token...');
    }

    const roles = this.reflector.getAllAndOverride<string[]>(RoleKey, [
      context.getHandler(),
      context.getClass(),
    ]);

    const payload = jsonwebtoken.verify(
      token,
      this.configService.get<string>('JWT_TOKEN_KEY') || 'default',
    ) as JwtPayload;

    this.logger.log('payload', payload);

    this.clsService.set('user', payload);

    const user = await this.prismaService.user.findUnique({
      where: { id: payload.id },
    });

    if (roles?.length && !roles?.includes(user!.role)) {
      throw new UnauthorizedException('User role must be an admin...!');
    }

    return true;
  }
}
