// src/analytics/analytics.controller.ts
import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/user.decorator';

@Controller('analytics')
@UseGuards(AuthGuard)
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('dashboard')
  async getDashboard(
    @CurrentUser() user: any,
    @Query('days', new ParseIntPipe({ optional: true })) days: number = 30,
  ) {
    return this.analyticsService.getUserAnalytics(user.id, days);
  }

  @Get('realtime')
  async getRealtimeStats(@CurrentUser() user: any) {
    return this.analyticsService.getRealtimeStats(user.id);
  }

  @Get('page/:pageId')
  async getPageAnalytics(
    @Param('pageId') pageId: string,
    @CurrentUser() user: any,
    @Query('days', new ParseIntPipe({ optional: true })) days: number = 30,
  ) {
    return this.analyticsService.getPageAnalytics(pageId, user.id, days);
  }
}