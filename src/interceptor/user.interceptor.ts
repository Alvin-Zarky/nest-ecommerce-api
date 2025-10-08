import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  UnauthorizedException,
} from '@nestjs/common';
import * as jsonwebtoken from 'jsonwebtoken';
import { JwtPayload } from 'src/interface';

@Injectable()
export class UserInterceptor implements NestInterceptor {
  constructor() {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const request = context.switchToHttp().getRequest();
    const header = request.headers.authorization?.startsWith('Bearer');

    if (header) {
      const token: string =
        header && request.headers.authorization?.split(' ')[1];

      if (!token) {
        throw new UnauthorizedException('Missing Authorization Token...');
      }

      const user = jsonwebtoken.decode(token) as JwtPayload;

      request.user = user;
    }

    return next.handle();
  }
}
