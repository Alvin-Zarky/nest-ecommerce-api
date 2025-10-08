import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class PaymentResultDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  status: string;
}
