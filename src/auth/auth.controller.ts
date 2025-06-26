// src/auth/auth.controller.ts (updated with OAuth)
import { Controller, Post, Body, UseGuards, Get, Headers, Query, Res } from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiQuery, ApiHeader } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';
import { CurrentUser } from './user.decorator';
import {
	SignUpDto,
	SignInDto,
	ResetPasswordDto,
	UpdatePasswordDto,
	RefreshTokenDto,
	OAuthSignInDto,
} from './dto/auth.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
	constructor(private authService: AuthService) {}

	@ApiOperation({ summary: 'Sign up a new user' })
	@ApiResponse({ status: 201, description: 'User successfully created' })
	@ApiResponse({ status: 400, description: 'Invalid input or user already exists' })
	@ApiBody({ type: SignUpDto })
	@Post('signup')
	async signUp(@Body() signUpDto: SignUpDto) {
		const { email, password, ...metadata } = signUpDto;
		return this.authService.signUp(email, password, metadata);
	}

	@ApiOperation({ summary: 'Sign in an existing user' })
	@ApiResponse({ status: 200, description: 'User successfully signed in' })
	@ApiResponse({ status: 401, description: 'Invalid credentials' })
	@ApiBody({ type: SignInDto })
	@Post('signin')
	async signIn(@Body() signInDto: SignInDto) {
		return this.authService.signIn(signInDto.email, signInDto.password);
	}

	@Post('oauth/signin')
	async signInWithOAuth(@Body() oauthDto: OAuthSignInDto) {
		return this.authService.signInWithOAuth(oauthDto);
	}

	@Get('oauth/callback')
	async handleOAuthCallback(
		@Query('access_token') accessToken: string,
		@Query('refresh_token') refreshToken: string,
		@Query('error') error: string,
		@Query('error_description') errorDescription: string,
		@Res() res: Response,
	) {
		if (error) {
			// Redirect to frontend with error
			return res.redirect(
				`${process.env.FRONTEND_URL}/auth/error?error=${encodeURIComponent(errorDescription || error)}`,
			);
		}

		try {
			const result = await this.authService.handleOAuthCallback(accessToken, refreshToken);

			// Redirect to frontend with tokens
			const params = new URLSearchParams({
				access_token: result.session.access_token,
				refresh_token: result.session.refresh_token,
				needs_setup: result.needsSetup.toString(),
			});

			return res.redirect(`${process.env.FRONTEND_URL}/auth/callback?${params}`);
		} catch (error) {
			return res.redirect(`${process.env.FRONTEND_URL}/auth/error?error=${encodeURIComponent(error.message)}`);
		}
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
				provider: user.app_metadata?.provider || 'email',
				createdAt: user.created_at,
			},
			profile: userProfile,
			needsSetup: !userProfile, // true if user needs to complete profile setup
		};
	}
}
