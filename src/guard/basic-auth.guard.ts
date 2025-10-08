import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WithImplicitCoercion } from 'buffer';

@Injectable()
export class BasicAuthGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    const header = request.headers.authorization;

    if (!header || !header.startsWith('Basic')) {
      throw new UnauthorizedException('Missing Authorization Basic Header');
    }

    const credential: WithImplicitCoercion<string> = header.split(' ')[1];

    const [username, password] = Buffer.from(credential, 'base64')
      .toString()
      .split(':');

    if (
      username === this.configService.get<string>('BASIC_AUTH_USER') &&
      password === this.configService.get<string>('BASIC_AUTH_PASSWORD')
    ) {
      return true;
    }

    throw new UnauthorizedException();
  }
}
