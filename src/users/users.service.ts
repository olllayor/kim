import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { CreateUserDto } from './dto/create-user.dto';
import { users } from 'src/database/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class UsersService {
	constructor(private databaseService: DatabaseService) {}

	async createUser(userId: string, createUserDto: CreateUserDto) {
		try {
			const [user] = await this.databaseService.db
				.insert(users)
				.values({
					id: userId,
					...createUserDto,
				})
				.returning();

			return user;
		} catch (error) {
			console.error('Error creating user:', error);
			throw error;
		}
	}

	async getUserByUsername(username: string) {
		const [user] = await this.databaseService.db.select().from(users).where(eq(users.username, username));

		if (!user) {
			throw new NotFoundException('User not found');
		}

		return user;
	}

	async getUserById(id: string) {
		const [user] = await this.databaseService.db.select().from(users).where(eq(users.id, id));

		if (!user) {
			throw new NotFoundException('User not found');
		}

		return user;
	}
	async updateUser(id: string, updateData: Partial<CreateUserDto>) {
		const [updatedUser] = await this.databaseService.db
			.update(users)
			.set({ ...updateData, updatedAt: new Date() })
			.where(eq(users.id, id))
			.returning();

		return updatedUser;
	}

	async checkUsernameAvailability(username: string): Promise<boolean> {
		const [existingUser] = await this.databaseService.db
			.select({ id: users.id })
			.from(users)
			.where(eq(users.username, username));

		return !existingUser;
	}
}
