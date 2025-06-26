// src/subscriptions/dto/subscription.dto.ts
import { IsString, IsOptional, IsIn, IsBoolean } from 'class-validator';

export class CreateSubscriptionDto {
	@IsString()
	@IsIn(['pro', 'premium'])
	planType: 'pro' | 'premium';

	@IsString()
	@IsIn(['monthly', 'annual'])
	interval: 'monthly' | 'annual';

	@IsOptional()
	@IsString()
	successUrl?: string;

	@IsOptional()
	@IsString()
	cancelUrl?: string;
}

export class UpdateSubscriptionDto {
	@IsOptional()
	@IsString()
	@IsIn(['pro', 'premium'])
	planType?: 'pro' | 'premium';

	@IsOptional()
	@IsBoolean()
	cancelAtPeriodEnd?: boolean;
}

export class PolarWebhookDto {
	@IsString()
	type: string;

	@IsString()
	id: string;

	data: any;
}
