// src/auth/auth.controller.ts
import { Controller, Post, Body, UseGuards, Get, Headers } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';
import { CurrentUser } from './user.decorator';
import { SignUpDto, SignInDto, ResetPasswordDto, UpdatePasswordDto, RefreshTokenDto } from './dto/auth.dto';

@Controller('auth')
export class AuthController {
	constructor(private authService: AuthService) {}

	@Post('signup')
	async signUp(@Body() signUpDto: SignUpDto) {
		const { email, password, ...metadata } = signUpDto;
		return this.authService.signUp(email, password, metadata);
	}

	@Post('signin')
	async signIn(@Body() signInDto: SignInDto) {
		return this.authService.signIn(signInDto.email, signInDto.password);
	}

	@Post('signout')
	@UseGuards(AuthGuard)
	async signOut(@Headers('authorization') authHeader: string) {
		const token = authHeader?.split(' ')[1];
		return this.authService.signOut(token);
	}

	@Post('refresh')
	async refreshToken(@Body() refreshTokenDto: RefreshTokenDto) {
		return this.authService.refreshToken(refreshTokenDto.refreshToken);
	}

	@Post('reset-password')
	async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
		return this.authService.resetPassword(resetPasswordDto.email);
	}

	@Post('update-password')
	@UseGuards(AuthGuard)
	async updatePassword(@Headers('authorization') authHeader: string, @Body() updatePasswordDto: UpdatePasswordDto) {
		const token = authHeader?.split(' ')[1];
		return this.authService.updatePassword(token, updatePasswordDto.newPassword);
	}

	@Get('me')
	@UseGuards(AuthGuard)
	async getProfile(@CurrentUser() user: any) {
		// Get user profile from our database
		const userProfile = await this.authService.getOrCreateUserProfile(user);

		return {
			supabaseUser: {
				id: user.id,
				email: user.email,
				emailConfirmed: user.email_confirmed_at !== null,
				createdAt: user.created_at,
			},
			profile: userProfile,
			needsSetup: !userProfile, // true if user needs to complete profile setup
		};
	}
}
