// drizzle.config.ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
	schema: './src/database/schema/index.ts',
	out: './src/database/migrations',
	dialect: 'postgresql',
	dbCredentials: {
		host: process.env.DB_HOST!,
		port: parseInt(process.env.DB_PORT!),
		user: process.env.DB_USER!,
		password: process.env.DB_PASSWORD!,
		database: process.env.DB_NAME!,
		ssl: false,
	},
	verbose: true,
	strict: true,
});
