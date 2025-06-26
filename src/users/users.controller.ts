// src/users/users.controller.ts
import { Controller, Get, Post, Put, Body, Param, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiParam, ApiQuery } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/user.decorator';
import { CreateUserDto } from './dto/create-user.dto';

@ApiTags('users')
@Controller('users')
export class UsersController {
	constructor(private usersService: UsersService) {}

	@ApiOperation({ summary: 'Setup user profile after authentication' })
	@ApiResponse({ status: 201, description: 'User profile successfully created' })
	@ApiResponse({ status: 400, description: 'Invalid input or username already taken' })
	@ApiResponse({ status: 401, description: 'Unauthorized' })
	@ApiBearerAuth('JWT-auth')
	@ApiBody({ type: CreateUserDto })
	@Post('setup')
	@UseGuards(AuthGuard)
	async setupUser(@CurrentUser() user: any, @Body() createUserDto: CreateUserDto) {
		return this.usersService.createUser(user.id, createUserDto);
	}

	@ApiOperation({ summary: 'Check if username is available' })
	@ApiResponse({ status: 200, description: 'Username availability status' })
	@ApiQuery({ name: 'username', description: 'Username to check', example: 'john_doe' })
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
