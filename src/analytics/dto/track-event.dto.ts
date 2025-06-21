// src/analytics/dto/track-event.dto.ts
import { IsString, IsOptional, IsIn } from 'class-validator';

export class TrackEventDto {
  @IsString()
  userId: string;

  @IsOptional()
  @IsString()
  pageId?: string;

  @IsOptional()
  @IsString()
  linkBlockId?: string;

  @IsString()
  @IsIn(['page_view', 'link_click'])
  eventType: string;

  @IsOptional()
  @IsString()
  ipAddress?: string;

  @IsOptional()
  @IsString()
  userAgent?: string;

  @IsOptional()
  @IsString()
  referer?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  city?: string;
}