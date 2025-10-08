import { SetMetadata } from '@nestjs/common';

export const RoleKey = 'ROLE_KEY';
export const Roles = (...roles: string[]) => SetMetadata(RoleKey, roles);
