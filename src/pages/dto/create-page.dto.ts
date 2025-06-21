// src/pages/dto/create-page.dto.ts
import { IsString, IsOptional, IsBoolean, Length } from 'class-validator';

export class CreatePageDto {
  @IsString()
  @Length(1, 100)
  title: string;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  description?: string;

  @IsOptional()
  @IsString()
  themeId?: string;

  @IsOptional()
  @IsString()
  customCss?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  seoTitle?: string;

  @IsOptional()
  @IsString()
  @Length(1, 200)
  seoDescription?: string;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}