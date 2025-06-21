import { ConfigService } from '@nestjs/config';

export const getAppConfig = (configService: ConfigService) => ({
	port: configService.get<number>('PORT', 3000),
	nodeEnv: configService.get<string>('NODE_ENV', 'development'),
	corsOrigins: configService.get<string>('CORS_ORIGINS', '*').split(','),
	apiPrefix: configService.get<string>('API_PREFIX', 'api'),
	uploadDir: configService.get<string>('UPLOAD_DIR', './uploads'),
	maxFileSize: configService.get<number>('MAX_FILE_SIZE', 5 * 1024 * 1024), // 5MB
});
