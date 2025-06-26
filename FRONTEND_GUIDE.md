# kim.uz Frontend Development Guide - Next.js

## 🚀 Project Overview

Build a modern, responsive frontend for the kim.uz link-in-bio platform using Next.js 14 with App Router, TypeScript, and Tailwind CSS.

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Backend API running on `http://localhost:8000`

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Shadcn/ui
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Authentication**: JWT + Supabase Auth
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React
- **Analytics**: Custom implementation
- **Deployment**: Vercel

## 📦 Installation & Setup

### 1. Create Next.js Project

```bash
npx create-next-app@latest kim-uz-frontend --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd kim-uz-frontend
```

### 2. Install Dependencies

```bash
# UI Components & Styling
npm install @radix-ui/react-slot @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-toast @radix-ui/react-select
npm install class-variance-authority clsx tailwind-merge lucide-react

# State Management & HTTP
npm install zustand axios @tanstack/react-query

# Forms & Validation
npm install react-hook-form @hookform/resolvers zod

# Authentication
npm install @supabase/supabase-js

# Drag & Drop (for link reordering)
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities

# Charts (for analytics)
npm install recharts

# Development
npm install -D @types/node
```

### 3. Setup Shadcn/ui

```bash
npx shadcn-ui@latest init
npx shadcn-ui@latest add button input label card dialog dropdown-menu toast select textarea
```

## 🗂️ Project Structure

```
src/
├── app/                    # Next.js 14 App Router
│   ├── (auth)/            # Auth group routes
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/       # Dashboard group routes
│   │   ├── analytics/
│   │   ├── links/
│   │   ├── pages/
│   │   ├── settings/
│   │   └── themes/
│   ├── [username]/        # Public profile pages
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/            # Reusable components
│   ├── ui/               # Shadcn/ui components
│   ├── auth/             # Authentication components
│   ├── dashboard/        # Dashboard components
│   ├── public/           # Public page components
│   └── shared/           # Shared components
├── lib/                  # Utilities & configurations
│   ├── api.ts           # API client
│   ├── auth.ts          # Auth utilities
│   ├── utils.ts         # General utilities
│   └── validations.ts   # Zod schemas
├── stores/              # Zustand stores
│   ├── auth.ts
│   ├── user.ts
│   └── theme.ts
├── types/               # TypeScript types
│   ├── api.ts
│   ├── auth.ts
│   └── user.ts
└── hooks/               # Custom React hooks
    ├── use-auth.ts
    └── use-api.ts
```

## ⚙️ Configuration Files

### Environment Variables (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=https://mnailuoosbjkxexbhxwj.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
```

### API Client (src/lib/api.ts)

```typescript
import axios from 'axios';
import { useAuthStore } from '@/stores/auth';

const api = axios.create({
	baseURL: process.env.NEXT_PUBLIC_API_URL,
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
	const token = useAuthStore.getState().token;
	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
	(response) => response,
	(error) => {
		if (error.response?.status === 401) {
			useAuthStore.getState().logout();
		}
		return Promise.reject(error);
	},
);

export default api;
```

### Auth Store (src/stores/auth.ts)

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
	user: User | null;
	token: string | null;
	isAuthenticated: boolean;
	login: (token: string, user: User) => void;
	logout: () => void;
}

export const useAuthStore = create<AuthState>()(
	persist(
		(set) => ({
			user: null,
			token: null,
			isAuthenticated: false,
			login: (token, user) => set({ token, user, isAuthenticated: true }),
			logout: () => set({ token: null, user: null, isAuthenticated: false }),
		}),
		{
			name: 'auth-storage',
		},
	),
);
```

## 🎨 Key Components

### 1. Authentication Pages

#### Login Page (src/app/(auth)/login/page.tsx)

```typescript
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      // API call to login
      const response = await api.post('/auth/signin', data);
      // Handle success
    } catch (error) {
      // Handle error
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign In to kim.uz</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Input
                {...register('email')}
                type="email"
                placeholder="Email"
                className={errors.email ? 'border-red-500' : ''}
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <Input
                {...register('password')}
                type="password"
                placeholder="Password"
                className={errors.password ? 'border-red-500' : ''}
              />
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
```

### 2. Dashboard Layout

#### Dashboard Layout (src/app/(dashboard)/layout.tsx)

```typescript
import { Sidebar } from '@/components/dashboard/sidebar';
import { Header } from '@/components/dashboard/header';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
```

### 3. Link Management

#### Links Page (src/app/(dashboard)/links/page.tsx)

```typescript
'use client';

import { useState, useEffect } from 'react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { LinkCard } from '@/components/dashboard/link-card';
import { AddLinkDialog } from '@/components/dashboard/add-link-dialog';

export default function LinksPage() {
  const [links, setLinks] = useState([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  // Fetch links
  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      const response = await api.get('/links/page/current');
      setLinks(response.data);
    } catch (error) {
      console.error('Failed to fetch links:', error);
    }
  };

  const handleDragEnd = (event) => {
    // Handle drag and drop reordering
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Manage Links</h1>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Link
        </Button>
      </div>

      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={links} strategy={verticalListSortingStrategy}>
          <div className="space-y-4">
            {links.map((link) => (
              <LinkCard key={link.id} link={link} />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <AddLinkDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onSuccess={fetchLinks}
      />
    </div>
  );
}
```

### 4. Public Profile Page

#### Public Profile (src/app/[username]/page.tsx)

```typescript
import { notFound } from 'next/navigation';
import { PublicProfile } from '@/components/public/public-profile';
import { api } from '@/lib/api';

interface Props {
  params: { username: string };
}

async function getPublicProfile(username: string) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/${username}`, {
      cache: 'no-store', // Always fetch fresh data
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch (error) {
    return null;
  }
}

export default async function PublicProfilePage({ params }: Props) {
  const profile = await getPublicProfile(params.username);

  if (!profile) {
    notFound();
  }

  return <PublicProfile profile={profile} />;
}

// Generate metadata for SEO
export async function generateMetadata({ params }: Props) {
  const profile = await getPublicProfile(params.username);

  if (!profile) {
    return {
      title: 'Profile not found',
    };
  }

  return {
    title: `${profile.displayName || profile.username} | kim.uz`,
    description: profile.bio || `Check out ${profile.displayName || profile.username}'s links`,
    openGraph: {
      title: `${profile.displayName || profile.username} | kim.uz`,
      description: profile.bio || `Check out ${profile.displayName || profile.username}'s links`,
      images: profile.avatarUrl ? [profile.avatarUrl] : [],
    },
  };
}
```

## 📱 Responsive Design

### Mobile-First Approach

```typescript
// Example responsive component
export function LinkCard({ link }) {
  return (
    <div className="
      w-full p-4
      md:p-6
      lg:p-8
      bg-white
      rounded-lg
      shadow-sm
      hover:shadow-md
      transition-shadow
    ">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{link.title}</h3>
          <p className="text-gray-500 text-sm truncate">{link.url}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Button size="sm" variant="outline">Edit</Button>
          <Button size="sm" variant="destructive">Delete</Button>
        </div>
      </div>
    </div>
  );
}
```

## 🔐 Authentication Flow

### Protected Routes

```typescript
// src/components/auth/auth-guard.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return <div>Loading...</div>;
  }

  return <>{children}</>;
}
```

## 📊 Analytics Dashboard

### Charts Component

```typescript
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function ClicksChart({ data }) {
  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="clicks" stroke="#8884d8" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
```

## 🎨 Theme System

### Theme Provider

```typescript
// src/components/theme/theme-provider.tsx
'use client';

import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark' | 'system';

const ThemeProviderContext = createContext<{
  theme: Theme;
  setTheme: (theme: Theme) => void;
}>({
  theme: 'system',
  setTheme: () => null,
});

export function ThemeProvider({ children, ...props }) {
  const [theme, setTheme] = useState<Theme>('system');

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
      root.classList.add(systemTheme);
      return;
    }

    root.classList.add(theme);
  }, [theme]);

  return (
    <ThemeProviderContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeProviderContext.Provider>
  );
}
```

## 🚀 Deployment

### Vercel Deployment

1. **Push to GitHub**

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/kim-uz-frontend.git
git push -u origin main
```

2. **Deploy to Vercel**

- Connect your GitHub repository to Vercel
- Add environment variables in Vercel dashboard
- Deploy automatically on git push

### Environment Variables for Production

```env
NEXT_PUBLIC_API_URL=https://your-api-domain.com
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 📚 API Integration Examples

### User Authentication

```typescript
// src/lib/auth.ts
export const authApi = {
	login: async (email: string, password: string) => {
		const response = await api.post('/auth/signin', { email, password });
		return response.data;
	},

	register: async (email: string, password: string, displayName?: string) => {
		const response = await api.post('/auth/signup', { email, password, displayName });
		return response.data;
	},

	getProfile: async () => {
		const response = await api.get('/auth/me');
		return response.data;
	},
};
```

### Links Management

```typescript
// src/lib/links.ts
export const linksApi = {
	getLinks: async (pageId: string) => {
		const response = await api.get(`/links/page/${pageId}`);
		return response.data;
	},

	createLink: async (linkData: CreateLinkData) => {
		const response = await api.post('/links', linkData);
		return response.data;
	},

	updateLink: async (linkId: string, linkData: UpdateLinkData) => {
		const response = await api.put(`/links/${linkId}`, linkData);
		return response.data;
	},

	deleteLink: async (linkId: string) => {
		const response = await api.delete(`/links/${linkId}`);
		return response.data;
	},
};
```

## 🔧 Development Scripts

Add these scripts to your `package.json`:

```json
{
	"scripts": {
		"dev": "next dev",
		"build": "next build",
		"start": "next start",
		"lint": "next lint",
		"type-check": "tsc --noEmit"
	}
}
```

## 📖 Additional Features to Implement

1. **Custom Themes**: Allow users to customize colors, fonts, and layouts
2. **Link Analytics**: Detailed click tracking and visitor insights
3. **Social Media Integration**: Auto-sync with social platforms
4. **QR Code Generation**: Generate QR codes for easy sharing
5. **Custom Domains**: Allow users to use their own domains
6. **Link Scheduling**: Schedule links to appear/disappear at specific times
7. **Link Password Protection**: Password-protected links
8. **Subscription Management**: Billing and plan management UI

## 🎯 Performance Optimization

- Use Next.js Image component for optimized images
- Implement lazy loading for link cards
- Use React Query for caching API responses
- Optimize bundle size with dynamic imports
- Implement service worker for offline functionality

## 🧪 Testing

```bash
# Install testing dependencies
npm install -D @testing-library/react @testing-library/jest-dom jest jest-environment-jsdom

# Add test scripts to package.json
"test": "jest",
"test:watch": "jest --watch"
```

This comprehensive guide provides everything needed to build a modern, feature-rich frontend for your kim.uz platform. The structure is scalable and follows Next.js best practices.
