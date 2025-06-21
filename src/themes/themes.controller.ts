// src/themes/themes.controller.ts
import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Query } from '@nestjs/common';
import { ThemesService } from './themes.service';
import { AuthGuard } from '../auth/auth.guard';
import { OptionalAuthGuard } from '../auth/optional-auth.guard';
import { CurrentUser } from '../auth/user.decorator';
import { CreateThemeDto } from './dto/create-theme.dto';

@Controller('themes')
export class ThemesController {
	constructor(private themesService: ThemesService) {}

	@Get()
	@UseGuards(OptionalAuthGuard)
	async getThemes(@CurrentUser() user: any) {
		// Get user's plan type to filter themes
		const userPlanType = user?.planType || 'free';
		return this.themesService.getAllThemes(userPlanType);
	}

	@Get(':id')
	async getTheme(@Param('id') id: string) {
		return this.themesService.getThemeById(id);
	}

	@Get(':id/css')
	async getThemeCSS(@Param('id') id: string, @Query() customVariables: Record<string, string>) {
		const css = await this.themesService.generatePageCSS(id, customVariables);
		return { css };
	}

	// Admin routes (you can add role-based guards later)
	@Post()
	@UseGuards(AuthGuard)
	async createTheme(@Body() createThemeDto: CreateThemeDto) {
		return this.themesService.createTheme(createThemeDto);
	}

	@Put(':id')
	@UseGuards(AuthGuard)
	async updateTheme(@Param('id') id: string, @Body() updateData: Partial<CreateThemeDto>) {
		return this.themesService.updateTheme(id, updateData);
	}

	@Delete(':id')
	@UseGuards(AuthGuard)
	async deleteTheme(@Param('id') id: string) {
		return this.themesService.deleteTheme(id);
	}

	@Post('seed')
	async seedThemes() {
		await this.themesService.seedDefaultThemes();
		return { message: 'Default themes seeded successfully' };
	}
}
