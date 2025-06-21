import {
	pgTable,
	uuid,
	varchar,
	text,
	timestamp,
	boolean,
	integer,
	jsonb,
	index,
	uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable(
	'users',
	{
		id: uuid('id').primaryKey(), 
		username: varchar('username', { length: 50 }).notNull(),
		displayName: varchar('display_name', { length: 100 }),
		bio: text('bio'),
		avatarUrl: varchar('avatar_url', { length: 500 }),
		planType: varchar('plan_type', { length: 20 }).default('free'),
		stripeCustomerId: varchar('stripe_customer_id', { length: 100 }),
		isVerified: boolean('is_verified').default(false),
		createdAt: timestamp('created_at').defaultNow(),
		updatedAt: timestamp('updated_at').defaultNow(),
	},
	(table) => ({
		usernameIdx: uniqueIndex('username_idx').on(table.username),
		planTypeIdx: index('plan_type_idx').on(table.planType),
	}),
);

export const landingPages = pgTable(
	'landing_pages',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		userId: uuid('user_id')
			.references(() => users.id, { onDelete: 'cascade' })
			.notNull(),
		title: varchar('title', { length: 100 }).notNull(),
		description: text('description'),
		themeId: varchar('theme_id', { length: 50 }).default('default'),
		customCss: text('custom_css'),
		seoTitle: varchar('seo_title', { length: 100 }),
		seoDescription: varchar('seo_description', { length: 200 }),
		isPublished: boolean('is_published').default(false),
		viewCount: integer('view_count').default(0),
		createdAt: timestamp('created_at').defaultNow(),
		updatedAt: timestamp('updated_at').defaultNow(),
	},
	(table) => ({
		userIdIdx: index('landing_pages_user_id_idx').on(table.userId),
		publishedIdx: index('landing_pages_published_idx').on(table.isPublished),
	}),
);

export const linkBlocks = pgTable(
	'link_blocks',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		pageId: uuid('page_id')
			.references(() => landingPages.id, { onDelete: 'cascade' })
			.notNull(),
		type: varchar('type', { length: 50 }).notNull(), // 'link', 'social', 'embed', 'text', 'divider'
		title: varchar('title', { length: 200 }),
		url: varchar('url', { length: 1000 }),
		description: text('description'),
		iconUrl: varchar('icon_url', { length: 500 }),
		backgroundColor: varchar('background_color', { length: 7 }),
		textColor: varchar('text_color', { length: 7 }),
		isVisible: boolean('is_visible').default(true),
		order: integer('order').notNull(),
		clickCount: integer('click_count').default(0),
		metadata: jsonb('metadata'), // for custom properties
		createdAt: timestamp('created_at').defaultNow(),
		updatedAt: timestamp('updated_at').defaultNow(),
	},
	(table) => ({
		pageIdIdx: index('link_blocks_page_id_idx').on(table.pageId),
		orderIdx: index('link_blocks_order_idx').on(table.pageId, table.order),
		typeIdx: index('link_blocks_type_idx').on(table.type),
	}),
);

export const themes = pgTable('themes', {
	id: varchar('id', { length: 50 }).primaryKey(),
	name: varchar('name', { length: 100 }).notNull(),
	description: text('description'),
	previewUrl: varchar('preview_url', { length: 500 }),
	cssTemplate: text('css_template').notNull(),
	isPremium: boolean('is_premium').default(false),
	isActive: boolean('is_active').default(true),
	createdAt: timestamp('created_at').defaultNow(),
});

export const subscriptions = pgTable(
	'subscriptions',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		userId: uuid('user_id')
			.references(() => users.id, { onDelete: 'cascade' })
			.notNull(),
		polarSubscriptionId: varchar('polar_subscription_id', { length: 100 }),
		planType: varchar('plan_type', { length: 20 }).notNull(),
		status: varchar('status', { length: 50 }).notNull(),
		currentPeriodStart: timestamp('current_period_start'),
		currentPeriodEnd: timestamp('current_period_end'),
		cancelAtPeriodEnd: boolean('cancel_at_period_end').default(false),
		createdAt: timestamp('created_at').defaultNow(),
		updatedAt: timestamp('updated_at').defaultNow(),
	},
	(table) => ({
		userIdIdx: uniqueIndex('subscriptions_user_id_idx').on(table.userId),
		statusIdx: index('subscriptions_status_idx').on(table.status),
	}),
);

export const analyticsEvents = pgTable(
	'analytics_events',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		userId: uuid('user_id').references(() => users.id),
		pageId: uuid('page_id').references(() => landingPages.id),
		linkBlockId: uuid('link_block_id').references(() => linkBlocks.id),
		eventType: varchar('event_type', { length: 50 }).notNull(), // 'page_view', 'link_click'
		ipAddress: varchar('ip_address', { length: 45 }),
		userAgent: text('user_agent'),
		referer: varchar('referer', { length: 500 }),
		country: varchar('country', { length: 2 }),
		city: varchar('city', { length: 100 }),
		timestamp: timestamp('timestamp').defaultNow(),
	},
	(table) => ({
		userIdIdx: index('analytics_user_id_idx').on(table.userId),
		pageIdIdx: index('analytics_page_id_idx').on(table.pageId),
		eventTypeIdx: index('analytics_event_type_idx').on(table.eventType),
		timestampIdx: index('analytics_timestamp_idx').on(table.timestamp),
	}),
);

export const customDomains = pgTable(
	'custom_domains',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		userId: uuid('user_id')
			.references(() => users.id, { onDelete: 'cascade' })
			.notNull(),
		domain: varchar('domain', { length: 100 }).notNull(),
		isVerified: boolean('is_verified').default(false),
		sslStatus: varchar('ssl_status', { length: 50 }).default('pending'),
		createdAt: timestamp('created_at').defaultNow(),
		verifiedAt: timestamp('verified_at'),
	},
	(table) => ({
		domainIdx: uniqueIndex('custom_domains_domain_idx').on(table.domain),
		userIdIdx: index('custom_domains_user_id_idx').on(table.userId),
	}),
);
