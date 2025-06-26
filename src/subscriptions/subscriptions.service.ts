// src/subscriptions/subscriptions.service.ts
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database/database.service';
import { subscriptions, users } from '../database/schema';
import { eq, and } from 'drizzle-orm';
import { CreateSubscriptionDto, UpdateSubscriptionDto } from './dto/subscription.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class SubscriptionsService {
	private readonly polarApiUrl = 'https://api.polar.sh';
	private readonly polarWebhookSecret: string;

	constructor(
		private databaseService: DatabaseService,
		private configService: ConfigService,
		private usersService: UsersService,
	) {
		this.polarWebhookSecret = this.configService.get<string>('POLAR_WEBHOOK_SECRET') || '';
	}

	async createCheckoutSession(userId: string, createSubscriptionDto: CreateSubscriptionDto) {
		const user = await this.usersService.getUserById(userId);

		// Check if user already has an active subscription
		const existingSubscription = await this.getUserSubscription(userId);
		if (existingSubscription && existingSubscription.status === 'active') {
			throw new BadRequestException('User already has an active subscription');
		}

		const { planType, interval, successUrl, cancelUrl } = createSubscriptionDto;

		// Polar.sh pricing (adjust based on your actual Polar.sh setup)
		const pricing = {
			pro: {
				monthly: { priceId: 'price_pro_monthly', amount: 800 }, // $8
				annual: { priceId: 'price_pro_annual', amount: 4800 }, // $48 ($4/month)
			},
			premium: {
				monthly: { priceId: 'price_premium_monthly', amount: 2900 }, // $29
				annual: { priceId: 'price_premium_annual', amount: 19200 }, // $192 ($16/month)
			},
		};

		const selectedPrice = pricing[planType][interval];

		try {
			// Create checkout session with Polar.sh
			const checkoutData = {
				price_id: selectedPrice.priceId,
				success_url: successUrl || `${process.env.FRONTEND_URL}/billing/success`,
				cancel_url: cancelUrl || `${process.env.FRONTEND_URL}/billing/cancel`,
				customer_email: '', // Email not available in user schema
				metadata: {
					user_id: userId,
					plan_type: planType,
					interval,
				},
			};

			// Mock Polar.sh API call (replace with actual Polar.sh SDK)
			const checkoutSession = await this.createPolarCheckoutSession(checkoutData);

			return {
				checkout_url: checkoutSession.url,
				session_id: checkoutSession.id,
			};
		} catch (error) {
			throw new BadRequestException('Failed to create checkout session');
		}
	}

	async getUserSubscription(userId: string) {
		const [subscription] = await this.databaseService.db
			.select()
			.from(subscriptions)
			.where(eq(subscriptions.userId, userId));

		return subscription;
	}

	async updateSubscription(userId: string, updateSubscriptionDto: UpdateSubscriptionDto) {
		const subscription = await this.getUserSubscription(userId);

		if (!subscription) {
			throw new NotFoundException('No subscription found');
		}

		const { planType, cancelAtPeriodEnd } = updateSubscriptionDto;

		try {
			// Update subscription with Polar.sh
			if (planType && planType !== subscription.planType && subscription.polarSubscriptionId) {
				await this.updatePolarSubscription(subscription.polarSubscriptionId, {
					plan_type: planType,
				});
			}

			if (cancelAtPeriodEnd !== undefined && subscription.polarSubscriptionId) {
				await this.updatePolarSubscription(subscription.polarSubscriptionId, {
					cancel_at_period_end: cancelAtPeriodEnd,
				});
			}

			// Update local database
			const [updatedSubscription] = await this.databaseService.db
				.update(subscriptions)
				.set({
					planType: planType || subscription.planType,
					cancelAtPeriodEnd: cancelAtPeriodEnd ?? subscription.cancelAtPeriodEnd,
					updatedAt: new Date(),
				})
				.where(eq(subscriptions.userId, userId))
				.returning();

			// Update user plan type
			await this.databaseService.db
				.update(users)
				.set({
					planType: planType || subscription.planType,
					updatedAt: new Date(),
				})
				.where(eq(users.id, userId));

			return updatedSubscription;
		} catch (error) {
			throw new BadRequestException('Failed to update subscription');
		}
	}

	async cancelSubscription(userId: string) {
		const subscription = await this.getUserSubscription(userId);

		if (!subscription) {
			throw new NotFoundException('No subscription found');
		}

		try {
			// Cancel with Polar.sh
			if (subscription.polarSubscriptionId) {
				await this.cancelPolarSubscription(subscription.polarSubscriptionId);
			}

			// Update local database
			const [updatedSubscription] = await this.databaseService.db
				.update(subscriptions)
				.set({
					cancelAtPeriodEnd: true,
					updatedAt: new Date(),
				})
				.where(eq(subscriptions.userId, userId))
				.returning();

			return updatedSubscription;
		} catch (error) {
			throw new BadRequestException('Failed to cancel subscription');
		}
	}

	async handleWebhook(payload: any, signature: string) {
		// Verify webhook signature
		if (!this.verifyWebhookSignature(payload, signature)) {
			throw new BadRequestException('Invalid webhook signature');
		}

		const { type, data } = payload;

		switch (type) {
			case 'subscription.created':
				await this.handleSubscriptionCreated(data);
				break;
			case 'subscription.updated':
				await this.handleSubscriptionUpdated(data);
				break;
			case 'subscription.cancelled':
				await this.handleSubscriptionCancelled(data);
				break;
			case 'subscription.deleted':
				await this.handleSubscriptionDeleted(data);
				break;
			case 'invoice.payment_succeeded':
				await this.handlePaymentSucceeded(data);
				break;
			case 'invoice.payment_failed':
				await this.handlePaymentFailed(data);
				break;
			default:
				console.log(`Unhandled webhook type: ${type}`);
		}

		return { received: true };
	}

	private async handleSubscriptionCreated(data: any) {
		const { user_id, plan_type } = data.metadata;

		await this.databaseService.db.insert(subscriptions).values({
			userId: user_id,
			polarSubscriptionId: data.id,
			planType: plan_type,
			status: data.status,
			currentPeriodStart: new Date(data.current_period_start * 1000),
			currentPeriodEnd: new Date(data.current_period_end * 1000),
			cancelAtPeriodEnd: data.cancel_at_period_end,
		});

		// Update user plan type
		await this.databaseService.db
			.update(users)
			.set({
				planType: plan_type,
				updatedAt: new Date(),
			})
			.where(eq(users.id, user_id));
	}

	private async handleSubscriptionUpdated(data: any) {
		await this.databaseService.db
			.update(subscriptions)
			.set({
				status: data.status,
				currentPeriodStart: new Date(data.current_period_start * 1000),
				currentPeriodEnd: new Date(data.current_period_end * 1000),
				cancelAtPeriodEnd: data.cancel_at_period_end,
				updatedAt: new Date(),
			})
			.where(eq(subscriptions.polarSubscriptionId, data.id));
	}

	private async handleSubscriptionCancelled(data: any) {
		await this.databaseService.db
			.update(subscriptions)
			.set({
				status: 'cancelled',
				cancelAtPeriodEnd: true,
				updatedAt: new Date(),
			})
			.where(eq(subscriptions.polarSubscriptionId, data.id));

		// Update user back to free plan
		const [subscription] = await this.databaseService.db
			.select()
			.from(subscriptions)
			.where(eq(subscriptions.polarSubscriptionId, data.id));

		if (subscription) {
			await this.databaseService.db
				.update(users)
				.set({
					planType: 'free',
					updatedAt: new Date(),
				})
				.where(eq(users.id, subscription.userId));
		}
	}

	private async handleSubscriptionDeleted(data: any) {
		// Remove subscription from database
		await this.databaseService.db.delete(subscriptions).where(eq(subscriptions.polarSubscriptionId, data.id));
	}

	private async handlePaymentSucceeded(data: any) {
		// Update subscription status to active
		await this.databaseService.db
			.update(subscriptions)
			.set({
				status: 'active',
				updatedAt: new Date(),
			})
			.where(eq(subscriptions.polarSubscriptionId, data.subscription));
	}

	private async handlePaymentFailed(data: any) {
		// Update subscription status to past_due
		await this.databaseService.db
			.update(subscriptions)
			.set({
				status: 'past_due',
				updatedAt: new Date(),
			})
			.where(eq(subscriptions.polarSubscriptionId, data.subscription));
	}

	private verifyWebhookSignature(payload: any, signature: string): boolean {
		// Implement Polar.sh webhook signature verification
		// This is a placeholder - implement according to Polar.sh docs
		const crypto = require('crypto');
		const computedSignature = crypto
			.createHmac('sha256', this.polarWebhookSecret)
			.update(JSON.stringify(payload))
			.digest('hex');

		return computedSignature === signature;
	}

	// Polar.sh API methods (mock implementations - replace with actual Polar.sh SDK)
	private async createPolarCheckoutSession(data: any) {
		// Mock implementation - replace with actual Polar.sh API call
		return {
			id: 'checkout_session_' + Date.now(),
			url: 'https://polar.sh/checkout/mock-session-url',
		};
	}

	private async updatePolarSubscription(subscriptionId: string, data: any) {
		// Mock implementation - replace with actual Polar.sh API call
		console.log(`Updating Polar subscription ${subscriptionId}:`, data);
	}

	private async cancelPolarSubscription(subscriptionId: string) {
		// Mock implementation - replace with actual Polar.sh API call
		console.log(`Cancelling Polar subscription ${subscriptionId}`);
	}

	// Feature access control
	async checkFeatureAccess(userId: string, feature: string): Promise<boolean> {
		const user = await this.usersService.getUserById(userId);
		const subscription = await this.getUserSubscription(userId);

		const featureMap = {
			free: ['unlimited_links', 'custom_themes'],
			pro: [
				'unlimited_links',
				'custom_themes',
				'redirect_links',
				'creator_tools',
				'advanced_insights',
				'creatorpass_vip',
				'additional_personalization',
			],
			premium: [
				'unlimited_links',
				'custom_themes',
				'redirect_links',
				'creator_tools',
				'advanced_insights',
				'creatorpass_vip',
				'additional_personalization',
				'custom_urls',
				'exclusive_access',
				'no_popup',
				'priority_support',
			],
		};

		const userPlan = subscription?.status === 'active' ? subscription.planType : 'free';
		return featureMap[userPlan]?.includes(feature) || false;
	}
}
