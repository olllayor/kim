// src/themes/themes.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { themes } from '../database/schema';
import { eq, and } from 'drizzle-orm';
import { CreateThemeDto } from './dto/create-theme.dto';

@Injectable()
export class ThemesService {
  constructor(private databaseService: DatabaseService) {}

  async createTheme(createThemeDto: CreateThemeDto) {
    const [theme] = await this.databaseService.db
      .insert(themes)
      .values(createThemeDto)
      .returning();

    return theme;
  }

  async getAllThemes(userPlanType: string = 'free') {
    let whereClause = eq(themes.isActive, true);

    // If user is on free plan, exclude premium themes
    if (userPlanType === 'free') {
      whereClause = and(eq(themes.isActive, true), eq(themes.isPremium, false));
    }

    const allThemes = await this.databaseService.db
      .select()
      .from(themes)
      .where(whereClause)
      .orderBy(themes.name);

    return allThemes;
  }

  async getThemeById(themeId: string) {
    const [theme] = await this.databaseService.db
      .select()
      .from(themes)
      .where(eq(themes.id, themeId));

    if (!theme) {
      throw new NotFoundException('Theme not found');
    }

    return theme;
  }

  async updateTheme(themeId: string, updateData: Partial<CreateThemeDto>) {
    const [updatedTheme] = await this.databaseService.db
      .update(themes)
      .set(updateData)
      .where(eq(themes.id, themeId))
      .returning();

    if (!updatedTheme) {
      throw new NotFoundException('Theme not found');
    }

    return updatedTheme;
  }

  async deleteTheme(themeId: string) {
    await this.databaseService.db
      .delete(themes)
      .where(eq(themes.id, themeId));

    return { message: 'Theme deleted successfully' };
  }

  // Generate CSS for a specific page with theme variables
  async generatePageCSS(themeId: string, customVariables?: Record<string, string>) {
    const theme = await this.getThemeById(themeId);
    
    let css = theme.cssTemplate;
    
    // Replace default variables
    const defaultVariables = {
      '--primary-color': '#007bff',
      '--secondary-color': '#6c757d',
      '--background-color': '#ffffff',
      '--text-color': '#333333',
      '--border-radius': '8px',
      '--font-family': '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
      '--shadow': '0 2px 10px rgba(0,0,0,0.1)',
    };

    // Merge with custom variables
    const variables = { ...defaultVariables, ...customVariables };

    // Replace variables in CSS
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`var\\(${key}\\)`, 'g');
      css = css.replace(regex, value);
    });

    return css;
  }

  // Seed default themes
  async seedDefaultThemes() {
    const defaultThemes = [
      {
        id: 'minimal',
        name: 'Minimal',
        description: 'Clean and minimal design',
        cssTemplate: this.getMinimalThemeCSS(),
        isPremium: false,
        isActive: true,
      },
      {
        id: 'dark',
        name: 'Dark Mode',
        description: 'Dark theme for night owls',
        cssTemplate: this.getDarkThemeCSS(),
        isPremium: false,
        isActive: true,
      },
      {
        id: 'gradient',
        name: 'Gradient',
        description: 'Beautiful gradient backgrounds',
        cssTemplate: this.getGradientThemeCSS(),
        isPremium: true,
        isActive: true,
      },
      {
        id: 'neon',
        name: 'Neon',
        description: 'Vibrant neon aesthetic',
        cssTemplate: this.getNeonThemeCSS(),
        isPremium: true,
        isActive: true,
      },
    ];

    for (const theme of defaultThemes) {
      try {
        await this.createTheme(theme);
      } catch (error) {
        // Theme might already exist, continue
        console.log(`Theme ${theme.id} already exists or error:`, error.message);
      }
    }
  }

  private getMinimalThemeCSS(): string {
    return `
      .landing-page {
        max-width: 480px;
        margin: 0 auto;
        padding: 2rem 1rem;
        background: var(--background-color);
        color: var(--text-color);
        font-family: var(--font-family);
        min-height: 100vh;
      }

      .profile-section {
        text-align: center;
        margin-bottom: 2rem;
      }

      .avatar {
        width: 96px;
        height: 96px;
        border-radius: 50%;
        margin: 0 auto 1rem;
        object-fit: cover;
        border: 3px solid var(--primary-color);
      }

      .display-name {
        font-size: 1.5rem;
        font-weight: 600;
        margin: 0 0 0.5rem;
        color: var(--text-color);
      }

      .bio {
        font-size: 1rem;
        color: var(--secondary-color);
        line-height: 1.5;
        margin: 0;
      }

      .links-section {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .link-block {
        display: block;
        padding: 1rem;
        text-decoration: none;
        background: #f8f9fa;
        border: 1px solid #e9ecef;
        border-radius: var(--border-radius);
        transition: all 0.2s ease;
        text-align: center;
      }

      .link-block:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow);
        border-color: var(--primary-color);
      }

      .link-title {
        font-weight: 500;
        color: var(--text-color);
        margin: 0;
      }

      .link-description {
        font-size: 0.9rem;
        color: var(--secondary-color);
        margin: 0.25rem 0 0;
      }

      .divider {
        height: 1px;
        background: #e9ecef;
        margin: 1rem 0;
      }

      .text-block {
        text-align: center;
        padding: 1rem;
        color: var(--secondary-color);
      }
    `;
  }

  private getDarkThemeCSS(): string {
    return `
      .landing-page {
        max-width: 480px;
        margin: 0 auto;
        padding: 2rem 1rem;
        background: #1a1a1a;
        color: #ffffff;
        font-family: var(--font-family);
        min-height: 100vh;
      }

      .profile-section {
        text-align: center;
        margin-bottom: 2rem;
      }

      .avatar {
        width: 96px;
        height: 96px;
        border-radius: 50%;
        margin: 0 auto 1rem;
        object-fit: cover;
        border: 3px solid #007bff;
      }

      .display-name {
        font-size: 1.5rem;
        font-weight: 600;
        margin: 0 0 0.5rem;
        color: #ffffff;
      }

      .bio {
        font-size: 1rem;
        color: #adb5bd;
        line-height: 1.5;
        margin: 0;
      }

      .links-section {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .link-block {
        display: block;
        padding: 1rem;
        text-decoration: none;
        background: #2d2d2d;
        border: 1px solid #404040;
        border-radius: var(--border-radius);
        transition: all 0.2s ease;
        text-align: center;
      }

      .link-block:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 20px rgba(0,123,255,0.3);
        border-color: #007bff;
        background: #343434;
      }

      .link-title {
        font-weight: 500;
        color: #ffffff;
        margin: 0;
      }

      .link-description {
        font-size: 0.9rem;
        color: #adb5bd;
        margin: 0.25rem 0 0;
      }

      .divider {
        height: 1px;
        background: #404040;
        margin: 1rem 0;
      }

      .text-block {
        text-align: center;
        padding: 1rem;
        color: #adb5bd;
      }
    `;
  }

  private getGradientThemeCSS(): string {
    return `
      .landing-page {
        max-width: 480px;
        margin: 0 auto;
        padding: 2rem 1rem;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: #ffffff;
        font-family: var(--font-family);
        min-height: 100vh;
      }

      .profile-section {
        text-align: center;
        margin-bottom: 2rem;
      }

      .avatar {
        width: 96px;
        height: 96px;
        border-radius: 50%;
        margin: 0 auto 1rem;
        object-fit: cover;
        border: 3px solid rgba(255,255,255,0.3);
      }

      .display-name {
        font-size: 1.5rem;
        font-weight: 600;
        margin: 0 0 0.5rem;
        color: #ffffff;
        text-shadow: 0 2px 4px rgba(0,0,0,0.3);
      }

      .bio {
        font-size: 1rem;
        color: rgba(255,255,255,0.9);
        line-height: 1.5;
        margin: 0;
      }

      .links-section {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .link-block {
        display: block;
        padding: 1rem;
        text-decoration: none;
        background: rgba(255,255,255,0.15);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255,255,255,0.2);
        border-radius: 12px;
        transition: all 0.3s ease;
        text-align: center;
      }

      .link-block:hover {
        transform: translateY(-2px);
        background: rgba(255,255,255,0.25);
        box-shadow: 0 8px 32px rgba(0,0,0,0.2);
      }

      .link-title {
        font-weight: 500;
        color: #ffffff;
        margin: 0;
      }

      .link-description {
        font-size: 0.9rem;
        color: rgba(255,255,255,0.8);
        margin: 0.25rem 0 0;
      }

      .divider {
        height: 1px;
        background: rgba(255,255,255,0.2);
        margin: 1rem 0;
      }

      .text-block {
        text-align: center;
        padding: 1rem;
        color: rgba(255,255,255,0.8);
      }
    `;
  }

  private getNeonThemeCSS(): string {
    return `
      .landing-page {
        max-width: 480px;
        margin: 0 auto;
        padding: 2rem 1rem;
        background: #0a0a0a;
        color: #00ffff;
        font-family: 'Courier New', monospace;
        min-height: 100vh;
      }

      .profile-section {
        text-align: center;
        margin-bottom: 2rem;
      }

      .avatar {
        width: 96px;
        height: 96px;
        border-radius: 50%;
        margin: 0 auto 1rem;
        object-fit: cover;
        border: 3px solid #00ffff;
        box-shadow: 0 0 20px #00ffff;
      }

      .display-name {
        font-size: 1.5rem;
        font-weight: 600;
        margin: 0 0 0.5rem;
        color: #00ffff;
        text-shadow: 0 0 10px #00ffff;
      }

      .bio {
        font-size: 1rem;
        color: #ff00ff;
        line-height: 1.5;
        margin: 0;
        text-shadow: 0 0 5px #ff00ff;
      }

      .links-section {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .link-block {
        display: block;
        padding: 1rem;
        text-decoration: none;
        background: rgba(0,255,255,0.1);
        border: 2px solid #00ffff;
        border-radius: 4px;
        transition: all 0.3s ease;
        text-align: center;
        position: relative;
      }

      .link-block:hover {
        background: rgba(0,255,255,0.2);
        box-shadow: 0 0 20px #00ffff;
        transform: translateY(-2px);
      }

      .link-block::before {
        content: '';
        position: absolute;
        top: -2px;
        left: -2px;
        right: -2px;
        bottom: -2px;
        background: linear-gradient(45deg, #00ffff, #ff00ff, #ffff00, #00ffff);
        border-radius: 4px;
        opacity: 0;
        z-index: -1;
        transition: opacity 0.3s ease;
      }

      .link-block:hover::before {
        opacity: 1;
      }

      .link-title {
        font-weight: 500;
        color: #00ffff;
        margin: 0;
        text-shadow: 0 0 5px #00ffff;
      }

      .link-description {
        font-size: 0.9rem;
        color: #ff00ff;
        margin: 0.25rem 0 0;
      }

      .divider {
        height: 2px;
        background: linear-gradient(90deg, transparent, #00ffff, transparent);
        margin: 1rem 0;
        box-shadow: 0 0 10px #00ffff;
      }

      .text-block {
        text-align: center;
        padding: 1rem;
        color: #ffff00;
        text-shadow: 0 0 5px #ffff00;
      }
    `;
  }
}