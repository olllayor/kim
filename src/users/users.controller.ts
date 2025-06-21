// src/users/users.controller.ts
import { Controller, Get, Post, Put, Body, Param, UseGuards, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/user.decorator';
import { CreateUserDto } from './dto/create-user.dto';

@Controller('users')
export class UsersController {
	constructor(private usersService: UsersService) {}

	@Post('setup')
	@UseGuards(AuthGuard)
	async setupUser(@CurrentUser() user: any, @Body() createUserDto: CreateUserDto) {
		return this.usersService.createUser(user.id, createUserDto);
	}

	@Get('check-username')
	async checkUsername(@Query('username') username: string) {
		const available = await this.usersService.checkUsernameAvailability(username);
		return { available };
	}

	@Get('profile')
	@UseGuards(AuthGuard)
	async getProfile(@CurrentUser() user: any) {
		return this.usersService.getUserById(user.id);
	}

	@Put('profile')
	@UseGuards(AuthGuard)
	async updateProfile(@CurrentUser() user: any, @Body() updateData: Partial<CreateUserDto>) {
		return this.usersService.updateUser(user.id, updateData);
	}

	@Get(':username')
	async getUserByUsername(@Param('username') username: string) {
		return this.usersService.getUserByUsername(username);
	}
}
