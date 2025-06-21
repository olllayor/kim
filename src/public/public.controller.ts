// src/public/public.controller.ts
import { Controller, Get, Param, Res, Ip, Headers } from '@nestjs/common';
import { Response } from 'express';
import { PagesService } from '../pages/pages.service';
import { UsersService } from '../users/users.service';
import { LinksService } from '../links/links.service';
import { AnalyticsService } from 'src/analytics/analytics.service';

@Controller()
export class PublicController {
	constructor(
		private pagesService: PagesService,
		private usersService: UsersService,
		private linksService: LinksService,
		private analyticsService: AnalyticsService,
	) {}

	@Get(':username')
	async getUserPage(
		@Param('username') username: string,
		@Ip() ip: string,
		@Headers('user-agent') userAgent: string,
		@Headers('referer') referer: string,
	) {
		// Get user and their published page
		const user = await this.usersService.getUserByUsername(username);
		const page = await this.pagesService.getPublishedPageByUsername(username);

		// Track page view
		await this.analyticsService.trackEvent({
			userId: user.id,
			pageId: page.id,
			eventType: 'page_view',
			ipAddress: ip,
			userAgent,
			referer,
		});

		// Increment view count
		await this.pagesService.incrementViewCount(page.id);

		return {
			user: {
				username: user.username,
				displayName: user.displayName,
				bio: user.bio,
				avatarUrl: user.avatarUrl,
				isVerified: user.isVerified,
			},
			page,
		};
	}

	@Get(':username/link/:linkId')
	async redirectLink(
		@Param('username') username: string,
		@Param('linkId') linkId: string,
		@Res() res: Response,
		@Ip() ip: string,
		@Headers('user-agent') userAgent: string,
		@Headers('referer') referer: string,
	) {
		// Get user first
		const user = await this.usersService.getUserByUsername(username);

		// Get the link and verify it belongs to this user's page
		const link = await this.linksService.getLinkForRedirect(linkId, user.id);

		// Track click event
		await this.analyticsService.trackEvent({
			userId: user.id,
			pageId: link.pageId,
			linkBlockId: link.id,
			eventType: 'link_click',
			ipAddress: ip,
			userAgent,
			referer,
		});

		// Increment click count
		await this.linksService.incrementClickCount(linkId);

		// Redirect to the URL
		return res.redirect(302, link.url);
	}
}
