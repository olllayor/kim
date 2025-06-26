// src/pages/pages.module.ts
import { Module } from '@nestjs/common';
import { PagesController } from './pages.controller';
import { PagesService } from './pages.service';
import { UsersModule } from '../users/users.module';

@Module({
	imports: [UsersModule],
	controllers: [PagesController],
	providers: [PagesService],
	exports: [PagesService],
})
export class PagesModule {}
