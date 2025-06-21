// src/links/dto/create-link.dto.ts
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsInt,
  IsIn,
  Length,
  IsUrl,
  Min,
} from 'class-validator';

export class CreateLinkDto {
  @IsString()
  pageId: string;

  @IsString()
  @IsIn(['link', 'social', 'embed', 'text', 'divider'])
  type: string;

  @IsOptional()
  @IsString()
  @Length(1, 200)
  title?: string;

  @IsOptional()
  @IsUrl()
  url?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  iconUrl?: string;

  @IsOptional()
  @IsString()
  backgroundColor?: string;

  @IsOptional()
  @IsString()
  textColor?: string;

  @IsOptional()
  @IsBoolean()
  isVisible?: boolean;

  @IsInt()
  @Min(0)
  order: number;

  @IsOptional()
  metadata?: any;
}