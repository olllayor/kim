# kim.uz API Documentation

## 🚀 Getting Started

Your kim.uz API is now running with comprehensive Swagger documentation!

### 📚 API Documentation

- **Swagger UI**: [http://localhost:8000/api/docs](http://localhost:8000/api/docs)
- **OpenAPI JSON**: [http://localhost:8000/api/docs-json](http://localhost:8000/api/docs-json)

### 🔑 Authentication

Most endpoints require JWT authentication. To use protected endpoints:

1. Use the `/auth/signin` or `/auth/signup` endpoints to get a JWT token
2. Click the "Authorize" button in Swagger UI
3. Enter `Bearer YOUR_JWT_TOKEN` in the authorization field

### 📖 API Features

- **Authentication**: Sign up, sign in, OAuth support
- **User Management**: Profile setup, username availability
- **Landing Pages**: Create and manage custom pages
- **Link Management**: Add, edit, reorder links
- **Analytics**: Track clicks and views
- **Themes**: Customize page appearance
- **Subscriptions**: Polar.sh billing integration
- **Public Access**: View public pages and links

### 🎯 Quick Test

Try these endpoints in Swagger:

1. `GET /users/check-username?username=test` - Check username availability
2. `POST /auth/signup` - Create a new account
3. `POST /auth/signin` - Sign in to get a JWT token

### 🔧 Development

The Swagger documentation is automatically generated from your code decorators and will update as you modify your controllers and DTOs.
