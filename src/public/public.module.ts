// src/public/public.module.ts
import { Module } from '@nestjs/common';
import { PublicController } from './public.controller';
import { UsersModule } from '../users/users.module';
import { LinksModule } from '../links/links.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { PagesModule } from 'src/pages/pages.module';

@Module({
	imports: [PagesModule, UsersModule, LinksModule, AnalyticsModule],
	controllers: [PublicController],
})
export class PublicModule {}
