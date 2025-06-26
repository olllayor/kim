// src/app.module.ts (complete final version)
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PagesModule } from './pages/pages.module';
import { LinksModule } from './links/links.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { ThemesModule } from './themes/themes.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { PublicModule } from './public/public.module';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			envFilePath: '.env',
		}),
		ThrottlerModule.forRoot([
			{
				name: 'short',
				ttl: 1000,
				limit: 3,
			},
			{
				name: 'medium',
				ttl: 10000,
				limit: 20,
			},
		]),
		DatabaseModule,
		AuthModule,
		UsersModule,
		PagesModule,
		LinksModule,
		AnalyticsModule,
		ThemesModule,
		SubscriptionsModule,
		PublicModule,
	],
})
export class AppModule {}
