// src/common/guards/feature-access.guard.ts
import { Injectable, CanActivate, ExecutionContext, ForbiddenException, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SubscriptionsService } from '../../subscriptions/subscriptions.service';

export const RequireFeature = (feature: string) => SetMetadata('feature', feature);

@Injectable()
export class FeatureAccessGuard implements CanActivate {
	constructor(
		private reflector: Reflector,
		private subscriptionsService: SubscriptionsService,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const feature = this.reflector.get<string>('feature', context.getHandler());

		if (!feature) {
			return true; // No feature restriction
		}

		const request = context.switchToHttp().getRequest();
		const user = request.user;

		if (!user) {
			throw new ForbiddenException('Authentication required');
		}

		const hasAccess = await this.subscriptionsService.checkFeatureAccess(user.id, feature);

		if (!hasAccess) {
			throw new ForbiddenException(`This feature requires a premium plan`);
		}

		return true;
	}
}
