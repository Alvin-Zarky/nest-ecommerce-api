import { Injectable } from '@nestjs/common';
import { ClsService as NestClsService } from 'nestjs-cls';

@Injectable()
export class ClsService {
  constructor(readonly cls: NestClsService) {}

  get(key: string): any {
    return this.cls.get(key);
  }

  set(key: string, value: any): void {
    this.cls.set(key, value);
  }

  get userId(): number {
    return this.cls.get('user.id');
  }

  get userName(): string {
    return this.cls.get('user.name');
  }
}
