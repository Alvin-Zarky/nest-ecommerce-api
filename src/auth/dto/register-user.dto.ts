import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterUserDto {
  @ApiProperty({ default: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ default: 'user@gmail.com' })
  @IsString()
  @IsEmail({}, { message: 'Invalid email format' })
  @Matches(/^[A-Z0-9._%+-]+@gmail\.com$/i, {
    message: 'Email must be a Gmail address (ends with @gmail.com)',
  })
  @IsNotEmpty()
  email: string;

  @ApiProperty()
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  @MaxLength(10, { message: 'Password must be at most 10 characters long' })
  @IsNotEmpty()
  password: string;
}
