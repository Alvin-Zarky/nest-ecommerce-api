import { Reflector } from '@nestjs/core';

export const PermissionCheck = Reflector.createDecorator<string[] | string>();
