// src/auth/auth.service.ts
import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { SupabaseService } from '../config/supabase.config';
import { UsersService } from '../users/users.service';
import { OAuthSignInDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
	constructor(
		private supabaseService: SupabaseService,
		private usersService: UsersService,
	) {}

	async signUp(email: string, password: string, metadata?: any) {
		const { data, error } = await this.supabaseService.getClient().auth.signUp({
			email,
			password,
			options: {
				data: metadata,
			},
		});

		if (error) {
			throw new BadRequestException(error.message);
		}

		return data;
	}

	async signIn(email: string, password: string) {
		const { data, error } = await this.supabaseService.getClient().auth.signInWithPassword({
			email,
			password,
		});

		if (error) {
			throw new UnauthorizedException(error.message);
		}

		return data;
	}

	async signInWithOAuth(oauthDto: OAuthSignInDto) {
		const { provider, redirectTo } = oauthDto;

		const { data, error } = await this.supabaseService.getClient().auth.signInWithOAuth({
			provider: provider as any,
			options: {
				redirectTo: redirectTo || `${process.env.FRONTEND_URL}/auth/callback`,
				queryParams: {
					access_type: 'offline',
					prompt: 'consent',
				},
			},
		});

		if (error) {
			throw new BadRequestException(error.message);
		}

		return data;
	}

	async handleOAuthCallback(accessToken: string, refreshToken: string) {
		try {
			// Set the session
			const { data, error } = await this.supabaseService.getClient().auth.setSession({
				access_token: accessToken,
				refresh_token: refreshToken,
			});

			if (error) {
				throw new UnauthorizedException(error.message);
			}

			const user = data.user;
			if (!user) {
				throw new UnauthorizedException('No user found');
			}

			// Check if user profile exists in our database
			let userProfile;
			try {
				userProfile = await this.usersService.getUserById(user.id);
			} catch (error) {
				// User profile doesn't exist, we'll need to create it
			}

			return {
				session: data.session,
				user: data.user,
				profile: userProfile,
				needsSetup: !userProfile,
			};
		} catch (error) {
			throw new UnauthorizedException('OAuth callback failed');
		}
	}

	async createOAuthUserProfile(userId: string, supabaseUser: any) {
		const userMetadata = supabaseUser.user_metadata || {};
		const providerData = {
			email: supabaseUser.email,
			displayName: userMetadata.full_name || userMetadata.name || userMetadata.email?.split('@')[0],
			avatarUrl: userMetadata.avatar_url || userMetadata.picture,
		};

		const baseUsername = (providerData.displayName || providerData.email.split('@')[0])
			.toLowerCase()
			.replace(/[^a-z0-9]/g, '');

		let username = baseUsername;
		let counter = 1;

		while (!(await this.usersService.checkUsernameAvailability(username))) {
			username = `${baseUsername}${counter}`;
			counter++;
		}

		const userProfile = await this.usersService.createUser(userId, {
			username,
			displayName: providerData.displayName,
			avatarUrl: providerData.avatarUrl,
		});

		return userProfile;
	}

	async signOut(accessToken: string) {
		const { error } = await this.supabaseService.getClient().auth.signOut();

		if (error) {
			throw new BadRequestException(error.message);
		}

		return { message: 'Signed out successfully' };
	}

	async refreshToken(refreshToken: string) {
		const { data, error } = await this.supabaseService.getClient().auth.refreshSession({ refresh_token: refreshToken });

		if (error) {
			throw new UnauthorizedException(error.message);
		}

		return data;
	}

	async resetPassword(email: string) {
		const { error } = await this.supabaseService.getClient().auth.resetPasswordForEmail(email, {
			redirectTo: `${process.env.FRONTEND_URL}/reset-password`,
		});

		if (error) {
			throw new BadRequestException(error.message);
		}

		return { message: 'Password reset email sent' };
	}

	async updatePassword(accessToken: string, newPassword: string) {
		const { data, error } = await this.supabaseService.getAdminClient().auth.updateUser({
			password: newPassword,
		});

		if (error) {
			throw new BadRequestException(error.message);
		}

		return data;
	}

	async verifyToken(token: string) {
		const { data, error } = await this.supabaseService.getClient().auth.getUser(token);

		if (error || !data.user) {
			throw new UnauthorizedException('Invalid token');
		}

		return data.user;
	}

	async getOrCreateUserProfile(supabaseUser: any) {
		try {
			// Try to get existing user profile
			const userProfile = await this.usersService.getUserById(supabaseUser.id);
			return userProfile;
		} catch (error) {
			// If user doesn't exist and this is an OAuth user, create profile automatically
			if (supabaseUser.app_metadata?.provider && supabaseUser.app_metadata.provider !== 'email') {
				return await this.createOAuthUserProfile(supabaseUser.id, supabaseUser);
			}

			// For email users, return null - they need to complete setup
			return null;
		}
	}
}
