import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'username' })
  @IsString()
  @IsOptional()
  @IsNotEmpty()
  name?: string;

  @ApiProperty({ example: 'email' })
  @IsString()
  @IsEmail()
  @Matches(/^[A-Z0-9._%+-]+@gmail\.com$/i, {
    message: 'Email must be a Gmail address (ends with @gmail.com)',
  })
  @IsOptional()
  @IsNotEmpty()
  email: string;
}
