// src/users/dto/create-user.dto.ts
import { IsString, IsOptional, Length, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
	@ApiProperty({
		description: 'Unique username (3-50 characters, alphanumeric, hyphens, and underscores only)',
		example: 'john_doe',
		minLength: 3,
		maxLength: 50,
		pattern: '^[a-zA-Z0-9_-]+$',
	})
	@IsString()
	@Length(3, 50)
	@Matches(/^[a-zA-Z0-9_-]+$/, {
		message: 'Username can only contain letters, numbers, hyphens, and underscores',
	})
	username: string;

	@ApiPropertyOptional({
		description: 'Display name for the user',
		example: 'John Doe',
		maxLength: 100,
	})
	@IsOptional()
	@IsString()
	@Length(1, 100)
	displayName?: string;

	@ApiPropertyOptional({
		description: 'User bio/description',
		example: 'Software developer and tech enthusiast',
		maxLength: 500,
	})
	@IsOptional()
	@IsString()
	@Length(1, 500)
	bio?: string;

	@IsOptional()
	@IsString()
	avatarUrl?: string;
}
