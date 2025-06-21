// src/links/links.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { LinksService } from './links.service';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/user.decorator';
import { CreateLinkDto } from './dto/create-link.dto';
import { UpdateLinkDto } from './dto/update-link.dto';

@Controller('links')
export class LinksController {
  constructor(private linksService: LinksService) {}

  @Post()
  @UseGuards(AuthGuard)
  async createLink(
    @CurrentUser() user: any,
    @Body() createLinkDto: CreateLinkDto,
  ) {
    return this.linksService.createLink(user.id, createLinkDto);
  }

  @Get('page/:pageId')
  @UseGuards(AuthGuard)
  async getPageLinks(@Param('pageId') pageId: string, @CurrentUser() user: any) {
    return this.linksService.getPageLinks(pageId, user.id);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  async updateLink(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updateLinkDto: UpdateLinkDto,
  ) {
    return this.linksService.updateLink(id, user.id, updateLinkDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteLink(@Param('id') id: string, @CurrentUser() user: any) {
    return this.linksService.deleteLink(id, user.id);
  }
}