// src/pages/pages.service.ts (add missing imports)
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { landingPages, linkBlocks, users, themes } from '../database/schema';
import { eq, and, desc, sql } from 'drizzle-orm';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';

@Injectable()
export class PagesService {
	constructor(private databaseService: DatabaseService) {}

	async createPage(userId: string, createPageDto: CreatePageDto) {
		const [page] = await this.databaseService.db
			.insert(landingPages)
			.values({
				userId,
				...createPageDto,
			})
			.returning();

		return page;
	}

	async getUserPages(userId: string) {
		const pages = await this.databaseService.db
			.select()
			.from(landingPages)
			.where(eq(landingPages.userId, userId))
			.orderBy(desc(landingPages.createdAt));

		return pages;
	}

	async getPageById(pageId: string, userId?: string) {
		const [page] = await this.databaseService.db.select().from(landingPages).where(eq(landingPages.id, pageId));

		if (!page) {
			throw new NotFoundException('Page not found');
		}

		// If userId is provided, check ownership
		if (userId && page.userId !== userId) {
			throw new ForbiddenException('You do not own this page');
		}

		return page;
	}

	async getPageWithLinks(pageId: string, userId?: string) {
		const page = await this.getPageById(pageId, userId);

		const links = await this.databaseService.db
			.select()
			.from(linkBlocks)
			.where(and(eq(linkBlocks.pageId, pageId), eq(linkBlocks.isVisible, true)))
			.orderBy(linkBlocks.order);

		return {
			...page,
			links,
		};
	}

	async getPageWithTheme(pageId: string, userId?: string) {
		const page = await this.getPageById(pageId, userId);

		const links = await this.databaseService.db
			.select()
			.from(linkBlocks)
			.where(and(eq(linkBlocks.pageId, pageId), eq(linkBlocks.isVisible, true)))
			.orderBy(linkBlocks.order);

		// Get theme details
		let theme: any = null;
		if (page.themeId) {
			try {
				const [themeResult] = await this.databaseService.db.select().from(themes).where(eq(themes.id, page.themeId));

				theme = themeResult || null;
			} catch (error) {
				// If theme not found, use default
				theme = { id: 'minimal', name: 'Minimal' };
			}
		}

		return {
			...page,
			links,
			theme,
		};
	}

	async updatePage(pageId: string, userId: string, updatePageDto: UpdatePageDto) {
		// First check if page exists and user owns it
		await this.getPageById(pageId, userId);

		const [updatedPage] = await this.databaseService.db
			.update(landingPages)
			.set({
				...updatePageDto,
				updatedAt: new Date(),
			})
			.where(and(eq(landingPages.id, pageId), eq(landingPages.userId, userId)))
			.returning();

		return updatedPage;
	}

	async deletePage(pageId: string, userId: string) {
		// First check if page exists and user owns it
		await this.getPageById(pageId, userId);

		await this.databaseService.db
			.delete(landingPages)
			.where(and(eq(landingPages.id, pageId), eq(landingPages.userId, userId)));

		return { message: 'Page deleted successfully' };
	}

	async incrementViewCount(pageId: string) {
		await this.databaseService.db
			.update(landingPages)
			.set({
				viewCount: sql`${landingPages.viewCount} + 1`,
			})
			.where(eq(landingPages.id, pageId));
	}

	async getPublishedPageByUsername(username: string) {
		const pages = await this.databaseService.db
			.select({
				id: landingPages.id,
				title: landingPages.title,
				description: landingPages.description,
				themeId: landingPages.themeId,
				customCss: landingPages.customCss,
				seoTitle: landingPages.seoTitle,
				seoDescription: landingPages.seoDescription,
				viewCount: landingPages.viewCount,
				userId: landingPages.userId,
				createdAt: landingPages.createdAt,
				updatedAt: landingPages.updatedAt,
			})
			.from(landingPages)
			.innerJoin(users, eq(landingPages.userId, users.id))
			.where(and(eq(users.username, username), eq(landingPages.isPublished, true)));

		if (!pages.length) {
			throw new NotFoundException('Page not found or not published');
		}

		// For now, return the first page (users might have multiple pages in future)
		const page = pages[0];

		// Get visible links
		const links = await this.databaseService.db
			.select()
			.from(linkBlocks)
			.where(and(eq(linkBlocks.pageId, page.id), eq(linkBlocks.isVisible, true)))
			.orderBy(linkBlocks.order);

		// Get theme if available
		let theme: any = null;
		if (page.themeId) {
			try {
				const [themeResult] = await this.databaseService.db.select().from(themes).where(eq(themes.id, page.themeId));

				theme = themeResult || null;
			} catch (error) {
				theme = { id: 'minimal', name: 'Minimal' };
			}
		}

		return {
			...page,
			links,
			theme,
		};
	}
}
