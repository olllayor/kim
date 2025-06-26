// src/links/links.service.ts
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { linkBlocks, landingPages } from '../database/schema';
import { eq, and, gte, lte, sql } from 'drizzle-orm';
import { CreateLinkDto } from './dto/create-link.dto';
import { UpdateLinkDto } from './dto/update-link.dto';

@Injectable()
export class LinksService {
	constructor(private databaseService: DatabaseService) {}

	async createLink(userId: string, createLinkDto: CreateLinkDto) {
		// Verify user owns the page
		await this.verifyPageOwnership(createLinkDto.pageId, userId);

		// Adjust order of existing links if needed
		await this.adjustLinkOrder(createLinkDto.pageId, createLinkDto.order, 'insert');

		const [link] = await this.databaseService.db.insert(linkBlocks).values(createLinkDto).returning();

		return link;
	}

	async getPageLinks(pageId: string, userId: string) {
		// Verify user owns the page
		await this.verifyPageOwnership(pageId, userId);

		const links = await this.databaseService.db
			.select()
			.from(linkBlocks)
			.where(eq(linkBlocks.pageId, pageId))
			.orderBy(linkBlocks.order);

		return links;
	}

	async updateLink(linkId: string, userId: string, updateLinkDto: UpdateLinkDto) {
		const link = await this.getLinkById(linkId);
		await this.verifyPageOwnership(link.pageId, userId);

		// If order is being changed, adjust other links
		if (updateLinkDto.order !== undefined && updateLinkDto.order !== link.order) {
			await this.reorderLinks(link.pageId, link.order, updateLinkDto.order);
		}

		const [updatedLink] = await this.databaseService.db
			.update(linkBlocks)
			.set({
				...updateLinkDto,
				updatedAt: new Date(),
			})
			.where(eq(linkBlocks.id, linkId))
			.returning();

		return updatedLink;
	}

	async deleteLink(linkId: string, userId: string) {
		const link = await this.getLinkById(linkId);
		await this.verifyPageOwnership(link.pageId, userId);

		await this.databaseService.db.delete(linkBlocks).where(eq(linkBlocks.id, linkId));

		// Adjust order of remaining links
		await this.adjustLinkOrder(link.pageId, link.order, 'delete');

		return { message: 'Link deleted successfully' };
	}

	async incrementClickCount(linkId: string) {
		await this.databaseService.db
			.update(linkBlocks)
			.set({
				clickCount: sql`${linkBlocks.clickCount} + 1`,
			})
			.where(eq(linkBlocks.id, linkId));
	}

	private async getLinkById(linkId: string) {
		const [link] = await this.databaseService.db.select().from(linkBlocks).where(eq(linkBlocks.id, linkId));

		if (!link) {
			throw new NotFoundException('Link not found');
		}

		return link;
	}

	private async verifyPageOwnership(pageId: string, userId: string) {
		const [page] = await this.databaseService.db.select().from(landingPages).where(eq(landingPages.id, pageId));

		if (!page) {
			throw new NotFoundException('Page not found');
		}

		if (page.userId !== userId) {
			throw new ForbiddenException('You do not own this page');
		}

		return page;
	}

	private async adjustLinkOrder(pageId: string, targetOrder: number, operation: 'insert' | 'delete') {
		if (operation === 'insert') {
			// Move existing links down
			await this.databaseService.db
				.update(linkBlocks)
				.set({
					order: sql`${linkBlocks.order} + 1`,
				})
				.where(and(eq(linkBlocks.pageId, pageId), gte(linkBlocks.order, targetOrder)));
		} else {
			// Move links up to fill the gap
			await this.databaseService.db
				.update(linkBlocks)
				.set({
					order: sql`${linkBlocks.order} - 1`,
				})
				.where(and(eq(linkBlocks.pageId, pageId), gte(linkBlocks.order, targetOrder)));
		}
	}

	// Add this method to src/links/links.service.ts
	async getLinkForRedirect(linkId: string, userId: string) {
		const [link] = await this.databaseService.db
			.select({
				id: linkBlocks.id,
				pageId: linkBlocks.pageId,
				url: linkBlocks.url,
				title: linkBlocks.title,
			})
			.from(linkBlocks)
			.innerJoin(landingPages, eq(linkBlocks.pageId, landingPages.id))
			.where(
				and(
					eq(linkBlocks.id, linkId),
					eq(landingPages.userId, userId),
					eq(linkBlocks.isVisible, true),
					eq(landingPages.isPublished, true),
				),
			);

		if (!link) {
			throw new NotFoundException('Link not found or not accessible');
		}

		return link;
	}

	private async reorderLinks(pageId: string, oldOrder: number, newOrder: number) {
		if (oldOrder < newOrder) {
			// Moving down: shift links up
			await this.databaseService.db
				.update(linkBlocks)
				.set({
					order: sql`${linkBlocks.order} - 1`,
				})
				.where(
					and(eq(linkBlocks.pageId, pageId), gte(linkBlocks.order, oldOrder + 1), lte(linkBlocks.order, newOrder)),
				);
		} else {
			// Moving up: shift links down
			await this.databaseService.db
				.update(linkBlocks)
				.set({
					order: sql`${linkBlocks.order} + 1`,
				})
				.where(
					and(eq(linkBlocks.pageId, pageId), gte(linkBlocks.order, newOrder), lte(linkBlocks.order, oldOrder - 1)),
				);
		}
	}
}
