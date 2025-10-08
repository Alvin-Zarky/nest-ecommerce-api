import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';

export class BaseQueryDto {
  @ApiPropertyOptional({ default: 1 })
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  @IsNotEmpty()
  page: number;

  @ApiPropertyOptional({ default: 10 })
  @IsNumber()
  @Type(() => Number)
  @IsPositive()
  @IsNotEmpty()
  limit: number;

  @ApiPropertyOptional()
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  searchName: string;
}
