// src/database/database.module.ts
import { Module, Global } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { SupabaseService } from '../config/supabase.config';

@Global()
@Module({
	providers: [DatabaseService, SupabaseService],
	exports: [DatabaseService, SupabaseService],
})
export class DatabaseModule {}
