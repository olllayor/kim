// src/themes/dto/create-theme.dto.ts
import { IsString, IsOptional, IsBoolean, Length } from 'class-validator';

export class CreateThemeDto {
  @IsString()
  @Length(1, 50)
  id: string; // e.g., 'minimal', 'dark', 'colorful'

  @IsString()
  @Length(1, 100)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  previewUrl?: string;

  @IsString()
  cssTemplate: string; // CSS template with variables

  @IsOptional()
  @IsBoolean()
  isPremium?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}