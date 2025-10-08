import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryProductDto {
  @ApiProperty({ default: 1, required: false })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  @IsNotEmpty()
  page: number;

  @ApiProperty({ default: 10, required: false })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  @IsNotEmpty()
  limit: number;

  @ApiPropertyOptional()
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  searchName: string;
}
