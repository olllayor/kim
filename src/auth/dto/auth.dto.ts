// src/auth/dto/auth.dto.ts
import { IsEmail, IsString, MinLength, IsOptional, IsIn } from 'class-validator';

export class SignUpDto {
	@IsEmail()
	email: string;

	@IsString()
	@MinLength(6)
	password: string;

	@IsOptional()
	@IsString()
	displayName?: string;
}

export class SignInDto {
	@IsEmail()
	email: string;

	@IsString()
	password: string;
}

export class OAuthSignInDto {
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
