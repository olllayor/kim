// src/auth/dto/auth.dto.ts
import { IsEmail, IsString, MinLength, IsOptional, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SignUpDto {
	@ApiProperty({
		description: 'User email address',
		example: 'user@example.com',
	})
	@IsEmail()
	email: string;

	@ApiProperty({
		description: 'User password (minimum 6 characters)',
		example: 'password123',
		minLength: 6,
	})
	@IsString()
	@MinLength(6)
	password: string;

	@ApiPropertyOptional({
		description: 'User display name',
		example: 'John Doe',
	})
	@IsOptional()
	@IsString()
	displayName?: string;
}

export class SignInDto {
	@ApiProperty({
		description: 'User email address',
		example: 'user@example.com',
	})
	@IsEmail()
	email: string;

	@ApiProperty({
		description: 'User password',
		example: 'password123',
	})
	@IsString()
	password: string;
}

export class OAuthSignInDto {
	@ApiProperty({
		description: 'OAuth provider',
		enum: ['google', 'apple'],
		example: 'google',
	})
	@IsString()
	@IsIn(['google', 'apple'])
	provider: 'google' | 'apple';

	@IsOptional()
	@IsString()
	redirectTo?: string;
}

export class OAuthCallbackDto {
	@IsString()
	code: string;

	@IsString()
	state?: string;
}

export class ResetPasswordDto {
	@IsEmail()
	email: string;
}

export class UpdatePasswordDto {
	@IsString()
	@MinLength(6)
	newPassword: string;
}

export class RefreshTokenDto {
	@IsString()
	refreshToken: string;
}
