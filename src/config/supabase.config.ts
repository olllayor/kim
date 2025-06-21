// src/config/supabase.config.ts
import { createClient } from '@supabase/supabase-js';
import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';

@Injectable()
export class SupabaseService {
  private supabase;
  private supabaseAdmin;

  constructor(private configService: ConfigService) {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
    const supabaseAnonKey = this.configService.get<string>('SUPABASE_ANON_KEY');
    const supabaseServiceKey = this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY');

    // Client for regular operations
    this.supabase = createClient(supabaseUrl!, supabaseAnonKey!);
    
    // Admin client for privileged operations
    this.supabaseAdmin = createClient(supabaseUrl!, supabaseServiceKey!);
  }

  getClient() {
    return this.supabase;
  }

  getAdminClient() {
    return this.supabaseAdmin;
  }
}