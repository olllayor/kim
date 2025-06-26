import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
	const app = await NestFactory.create(AppModule);

	// Enable validation pipes globally
	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			forbidNonWhitelisted: true,
			transform: true,
		}),
	);

	// Enable CORS
	app.enableCors({
		origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
		credentials: true,
	});

	// Swagger configuration
	const config = new DocumentBuilder()
		.setTitle('kim.uz API')
		.setDescription('A powerful link-in-bio platform API with custom themes, analytics, and subscription management')
		.setVersion('1.0')
		.addTag('auth', 'Authentication endpoints')
		.addTag('users', 'User management')
		.addTag('pages', 'Landing page management')
		.addTag('links', 'Link management')
		.addTag('analytics', 'Analytics and tracking')
		.addTag('themes', 'Theme management')
		.addTag('subscriptions', 'Subscription and billing')
		.addTag('public', 'Public endpoints')
		.addBearerAuth(
			{
				type: 'http',
				scheme: 'bearer',
				bearerFormat: 'JWT',
				name: 'JWT',
				description: 'Enter JWT token',
				in: 'header',
			},
			'JWT-auth', // This name here is important for matching up with @ApiBearerAuth() in your controller!
		)
		.build();

	const document = SwaggerModule.createDocument(app, config);
	SwaggerModule.setup('api/docs', app, document, {
		customSiteTitle: 'kim.uz API Documentation',
		customfavIcon: '/favicon.ico',
		customJs: [
			'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui-bundle.min.js',
			'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui-standalone-preset.min.js',
		],
		customCssUrl: ['https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui.min.css'],
	});

	await app.listen(process.env.PORT ?? 8000);
	console.log(`🚀 Application is running on: http://localhost:${process.env.PORT ?? 8000}`);
	console.log(`📚 Swagger documentation: http://localhost:${process.env.PORT ?? 8000}/api/docs`);
}
bootstrap();
