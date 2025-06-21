// src/links/dto/update-link.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateLinkDto } from './create-link.dto';
import { OmitType } from '@nestjs/mapped-types';

export class UpdateLinkDto extends PartialType(
  OmitType(CreateLinkDto, ['pageId'] as const)
) {}