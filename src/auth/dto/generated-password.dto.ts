import { PickType } from '@nestjs/swagger';
import { ChangePasswordDto } from './change-password.dto';

export class GeneratedPasswordDto extends PickType(ChangePasswordDto, [
  'password',
]) {}
