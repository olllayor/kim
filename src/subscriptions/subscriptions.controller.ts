// src/subscriptions/subscriptions.controller.ts
import { Controller, Get, Post, Put, Delete, Body, UseGuards, Headers, RawBody, Param, Query } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/user.decorator';
import { CreateSubscriptionDto, UpdateSubscriptionDto } from './dto/subscription.dto';

@Controller('subscriptions')
export class SubscriptionsController {
	constructor(private subscriptionsService: SubscriptionsService) {}

	@Post('checkout')
	@UseGuards(AuthGuard)
	async createCheckoutSession(@CurrentUser() user: any, @Body() createSubscriptionDto: CreateSubscriptionDto) {
		return this.subscriptionsService.createCheckoutSession(user.id, createSubscriptionDto);
	}

	@Get('current')
	@UseGuards(AuthGuard)
	async getCurrentSubscription(@CurrentUser() user: any) {
		const subscription = await this.subscriptionsService.getUserSubscription(user.id);
		return subscription || { planType: 'free', status: null };
	}

	@Put('current')
	@UseGuards(AuthGuard)
	async updateSubscription(@CurrentUser() user: any, @Body() updateSubscriptionDto: UpdateSubscriptionDto) {
		return this.subscriptionsService.updateSubscription(user.id, updateSubscriptionDto);
	}

	@Delete('current')
	@UseGuards(AuthGuard)
	async cancelSubscription(@CurrentUser() user: any) {
		return this.subscriptionsService.cancelSubscription(user.id);
	}

	@Get('feature/:feature')
	@UseGuards(AuthGuard)
	async checkFeatureAccess(@CurrentUser() user: any, @Param('feature') feature: string) {
		const hasAccess = await this.subscriptionsService.checkFeatureAccess(user.id, feature);
		return { hasAccess, feature };
	}

	@Post('webhook')
	async handleWebhook(@RawBody() rawBody: Buffer, @Headers('polar-signature') signature: string) {
		const payload = JSON.parse(rawBody.toString());
		return this.subscriptionsService.handleWebhook(payload, signature);
	}
}
