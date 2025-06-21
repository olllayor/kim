// src/pages/pages.controller.ts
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
import { PagesService } from './pages.service';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/user.decorator';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';

@Controller('pages')
export class PagesController {
  constructor(private pagesService: PagesService) {}

  @Post()
  @UseGuards(AuthGuard)
  async createPage(
    @CurrentUser() user: any,
    @Body() createPageDto: CreatePageDto,
  ) {
    return this.pagesService.createPage(user.id, createPageDto);
  }

  @Get('my-pages')
  @UseGuards(AuthGuard)
  async getMyPages(@CurrentUser() user: any) {
    return this.pagesService.getUserPages(user.id);
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  async getPage(@Param('id') id: string, @CurrentUser() user: any) {
    return this.pagesService.getPageWithLinks(id, user.id);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  async updatePage(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updatePageDto: UpdatePageDto,
  ) {
    return this.pagesService.updatePage(id, user.id, updatePageDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deletePage(@Param('id') id: string, @CurrentUser() user: any) {
    return this.pagesService.deletePage(id, user.id);
  }
}