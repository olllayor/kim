// src/auth/auth.guard.ts (updated)
import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../config/supabase.config';

@Injectable()
export class AuthGuard implements CanActivate {
	constructor(private supabaseService: SupabaseService) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const request = context.switchToHttp().getRequest();
		const token = this.extractTokenFromHeader(request);

		if (!token) {
			throw new UnauthorizedException('Authentication token required');
		}

		try {
			const {
				data: { user },
				error,
			} = await this.supabaseService.getClient().auth.getUser(token);

			if (error) {
				throw new UnauthorizedException('Invalid authentication token');
			}

			if (!user) {
				throw new UnauthorizedException('User not found');
			}

			// Check if email is confirmed (optional - depends on your requirements)
			if (!user.email_confirmed_at) {
				throw new UnauthorizedException('Please verify your email address');
			}

			request.user = user;
			return true;
		} catch (error) {
			if (error instanceof UnauthorizedException) {
				throw error;
			}
			throw new UnauthorizedException('Authentication failed');
		}
	}

	private extractTokenFromHeader(request: any): string | undefined {
		const [type, token] = request.headers.authorization?.split(' ') ?? [];
		return type === 'Bearer' ? token : undefined;
	}
}
