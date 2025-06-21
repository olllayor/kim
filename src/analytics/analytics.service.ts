// src/analytics/analytics.service.ts
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { analyticsEvents, landingPages, linkBlocks, users } from '../database/schema';
import { eq, and, gte, lte, desc, count, sql } from 'drizzle-orm';
import { TrackEventDto } from './dto/track-event.dto';

@Injectable()
export class AnalyticsService {
	constructor(private databaseService: DatabaseService) {}

	async trackEvent(trackEventDto: TrackEventDto) {
		// Get location data from IP (you can integrate with a service like ipapi.co)
		const locationData = await this.getLocationFromIP(trackEventDto.ipAddress);

		await this.databaseService.db.insert(analyticsEvents).values({
			...trackEventDto,
			country: locationData?.country,
			city: locationData?.city,
			timestamp: new Date(),
		});
	}

	async getPageAnalytics(pageId: string, userId: string, days: number = 30) {
		const startDate = new Date();
		startDate.setDate(startDate.getDate() - days);

		// Check if user owns this page
		await this.verifyPageOwnership(pageId, userId);

		const [pageViews, linkClicks, topLinks, dailyStats] = await Promise.all([
			this.getPageViews(pageId, startDate),
			this.getLinkClicks(pageId, startDate),
			this.getTopLinks(pageId, startDate),
			this.getDailyStats(pageId, startDate),
		]);

		return {
			pageViews,
			linkClicks,
			topLinks,
			dailyStats,
			period: `${days} days`,
		};
	}

	async getUserAnalytics(userId: string, days: number = 30) {
		const startDate = new Date();
		startDate.setDate(startDate.getDate() - days);

		// Get all user's pages
		const userPages = await this.databaseService.db
			.select({ id: landingPages.id })
			.from(landingPages)
			.where(eq(landingPages.userId, userId));

		const pageIds = userPages.map((p) => p.id);

		if (pageIds.length === 0) {
			return {
				totalViews: 0,
				totalClicks: 0,
				dailyStats: [],
				topPages: [],
				period: `${days} days`,
			};
		}

		const [totalViews, totalClicks, topPages, dailyStats] = await Promise.all([
			this.getTotalViews(pageIds, startDate),
			this.getTotalClicks(pageIds, startDate),
			this.getTopPages(userId, startDate),
			this.getUserDailyStats(pageIds, startDate),
		]);

		return {
			totalViews,
			totalClicks,
			topPages,
			dailyStats,
			period: `${days} days`,
		};
	}

	async getRealtimeStats(userId: string) {
		// Get stats for last 24 hours
		const oneDayAgo = new Date();
		oneDayAgo.setHours(oneDayAgo.getHours() - 24);

		const userPages = await this.databaseService.db
			.select({ id: landingPages.id })
			.from(landingPages)
			.where(eq(landingPages.userId, userId));

		const pageIds = userPages.map((p) => p.id);

		if (pageIds.length === 0) {
			return { activeVisitors: 0, recentEvents: [] };
		}

		// Get recent events (last 30 minutes for "active" visitors)
		const thirtyMinutesAgo = new Date();
		thirtyMinutesAgo.setMinutes(thirtyMinutesAgo.getMinutes() - 30);

		const [activeVisitors, recentEvents] = await Promise.all([
			this.getActiveVisitors(pageIds, thirtyMinutesAgo),
			this.getRecentEvents(pageIds, oneDayAgo),
		]);

		return {
			activeVisitors,
			recentEvents,
		};
	}

	private async getPageViews(pageId: string, startDate: Date) {
		const [result] = await this.databaseService.db
			.select({ count: count() })
			.from(analyticsEvents)
			.where(
				and(
					eq(analyticsEvents.pageId, pageId),
					eq(analyticsEvents.eventType, 'page_view'),
					gte(analyticsEvents.timestamp, startDate),
				),
			);

		return result.count;
	}

	private async getLinkClicks(pageId: string, startDate: Date) {
		const [result] = await this.databaseService.db
			.select({ count: count() })
			.from(analyticsEvents)
			.where(
				and(
					eq(analyticsEvents.pageId, pageId),
					eq(analyticsEvents.eventType, 'link_click'),
					gte(analyticsEvents.timestamp, startDate),
				),
			);

		return result.count;
	}

	private async getTopLinks(pageId: string, startDate: Date) {
		const topLinks = await this.databaseService.db
			.select({
				linkId: analyticsEvents.linkBlockId,
				title: linkBlocks.title,
				clicks: count(),
			})
			.from(analyticsEvents)
			.innerJoin(linkBlocks, eq(analyticsEvents.linkBlockId, linkBlocks.id))
			.where(
				and(
					eq(analyticsEvents.pageId, pageId),
					eq(analyticsEvents.eventType, 'link_click'),
					gte(analyticsEvents.timestamp, startDate),
				),
			)
			.groupBy(analyticsEvents.linkBlockId, linkBlocks.title)
			.orderBy(desc(count()))
			.limit(10);

		return topLinks;
	}

	private async getDailyStats(pageId: string, startDate: Date) {
		const dailyStats = await this.databaseService.db
			.select({
				date: sql<string>`DATE(${analyticsEvents.timestamp})`,
				pageViews: sql<number>`COUNT(CASE WHEN ${analyticsEvents.eventType} = 'page_view' THEN 1 END)`,
				linkClicks: sql<number>`COUNT(CASE WHEN ${analyticsEvents.eventType} = 'link_click' THEN 1 END)`,
			})
			.from(analyticsEvents)
			.where(and(eq(analyticsEvents.pageId, pageId), gte(analyticsEvents.timestamp, startDate)))
			.groupBy(sql`DATE(${analyticsEvents.timestamp})`)
			.orderBy(sql`DATE(${analyticsEvents.timestamp})`);

		return dailyStats;
	}

	private async getTotalViews(pageIds: string[], startDate: Date) {
		const [result] = await this.databaseService.db
			.select({ count: count() })
			.from(analyticsEvents)
			.where(
				and(
					sql`${analyticsEvents.pageId} = ANY(${pageIds})`,
					eq(analyticsEvents.eventType, 'page_view'),
					gte(analyticsEvents.timestamp, startDate),
				),
			);

		return result.count;
	}

	private async getTotalClicks(pageIds: string[], startDate: Date) {
		const [result] = await this.databaseService.db
			.select({ count: count() })
			.from(analyticsEvents)
			.where(
				and(
					sql`${analyticsEvents.pageId} = ANY(${pageIds})`,
					eq(analyticsEvents.eventType, 'link_click'),
					gte(analyticsEvents.timestamp, startDate),
				),
			);

		return result.count;
	}

	private async getTopPages(userId: string, startDate: Date) {
		const topPages = await this.databaseService.db
			.select({
				pageId: analyticsEvents.pageId,
				pageTitle: landingPages.title,
				views: count(),
			})
			.from(analyticsEvents)
			.innerJoin(landingPages, eq(analyticsEvents.pageId, landingPages.id))
			.where(
				and(
					eq(landingPages.userId, userId),
					eq(analyticsEvents.eventType, 'page_view'),
					gte(analyticsEvents.timestamp, startDate),
				),
			)
			.groupBy(analyticsEvents.pageId, landingPages.title)
			.orderBy(desc(count()))
			.limit(5);

		return topPages;
	}

	private async getUserDailyStats(pageIds: string[], startDate: Date) {
		const dailyStats = await this.databaseService.db
			.select({
				date: sql<string>`DATE(${analyticsEvents.timestamp})`,
				pageViews: sql<number>`COUNT(CASE WHEN ${analyticsEvents.eventType} = 'page_view' THEN 1 END)`,
				linkClicks: sql<number>`COUNT(CASE WHEN ${analyticsEvents.eventType} = 'link_click' THEN 1 END)`,
			})
			.from(analyticsEvents)
			.where(and(sql`${analyticsEvents.pageId} = ANY(${pageIds})`, gte(analyticsEvents.timestamp, startDate)))
			.groupBy(sql`DATE(${analyticsEvents.timestamp})`)
			.orderBy(sql`DATE(${analyticsEvents.timestamp})`);

		return dailyStats;
	}

	private async getActiveVisitors(pageIds: string[], startTime: Date) {
		const [result] = await this.databaseService.db
			.select({ count: sql<number>`COUNT(DISTINCT ${analyticsEvents.ipAddress})` })
			.from(analyticsEvents)
			.where(and(sql`${analyticsEvents.pageId} = ANY(${pageIds})`, gte(analyticsEvents.timestamp, startTime)));

		return result.count;
	}

	private async getRecentEvents(pageIds: string[], startTime: Date) {
		const events = await this.databaseService.db
			.select({
				eventType: analyticsEvents.eventType,
				timestamp: analyticsEvents.timestamp,
				country: analyticsEvents.country,
				city: analyticsEvents.city,
				pageTitle: landingPages.title,
				linkTitle: linkBlocks.title,
			})
			.from(analyticsEvents)
			.leftJoin(landingPages, eq(analyticsEvents.pageId, landingPages.id))
			.leftJoin(linkBlocks, eq(analyticsEvents.linkBlockId, linkBlocks.id))
			.where(and(sql`${analyticsEvents.pageId} = ANY(${pageIds})`, gte(analyticsEvents.timestamp, startTime)))
			.orderBy(desc(analyticsEvents.timestamp))
			.limit(20);

		return events;
	}

	private async verifyPageOwnership(pageId: string, userId: string) {
		const [page] = await this.databaseService.db
			.select({ userId: landingPages.userId })
			.from(landingPages)
			.where(eq(landingPages.id, pageId));

		if (!page || page.userId !== userId) {
			throw new Error('Page not found or access denied');
		}
	}

	private async getLocationFromIP(ipAddress?: string) {
		if (!ipAddress || ipAddress === '127.0.0.1' || ipAddress === '::1') {
			return null;
		}

		try {
			// You can use ipapi.co, ipinfo.io, or similar service
			const response = await fetch(`http://ip-api.com/json/${ipAddress}`);
			const data = await response.json();

			if (data.status === 'success') {
				return {
					country: data.countryCode,
					city: data.city,
				};
			}
		} catch (error) {
			console.error('Failed to get location from IP:', error);
		}

		return null;
	}
}
