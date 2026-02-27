# Todo API

A production-ready RESTful API built with Express.js, Prisma ORM, and PostgreSQL, featuring internationalization, rate limiting, API documentation, and automated CI/CD pipelines.

## Features

- ✅ **User Management** - Complete CRUD operations
- ✅ **Data Validation** - Express-validator with custom rules
- ✅ **REGEX Constants** - Centralized regex patterns for consistent validation
- ✅ **Response Utilities** - Standardized API response format
- ✅ **Pagination** - Built-in pagination with metadata
- ✅ **Internationalization (i18n)** - Support for English, Gujarati, and Hindi
- ✅ **Rate Limiting** - Global and endpoint-specific throttling
- ✅ **API Documentation** - Interactive Swagger UI
- ✅ **Code Quality** - ESLint + Prettier with pre-commit hooks
- ✅ **CI/CD Pipeline** - Automated testing and deployment with GitHub Actions
- ✅ **Database ORM** - Prisma 7 with PostgreSQL adapter
- ✅ **Soft Deletes** - Data safety with recovery options
- ✅ **Health Check** - Application monitoring endpoint

## Tech Stack

- **Runtime:** Node.js 22.x
- **Framework:** Express.js 5.2.1
- **Database:** PostgreSQL with Prisma 7.4.1
- **Validation:** express-validator 7.3.1
- **i18n:** i18n 0.15.3
- **Documentation:** Swagger (OpenAPI 3.0)
- **Security:** express-rate-limit 8.2.1
- **Code Quality:** ESLint 10.x, Prettier 3.8.1, Husky 9.1.7

## Quick Start

### Prerequisites

- Node.js 22.x or later
- PostgreSQL 14.x or later
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd todo
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment:

```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. Setup database:

```bash
npx prisma generate
npx prisma db push
```

5. Start the server:

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will start on http://localhost:3000

## API Documentation

Interactive API documentation is available at:

- **Swagger UI:** http://localhost:3000/api-docs
- **Health Check:** http://localhost:3000/health

### Available Endpoints

#### User Management

| Method | Endpoint         | Description      | Rate Limit |
| ------ | ---------------- | ---------------- | ---------- |
| POST   | `/api/users`     | Create new user  | 3/hour     |
| GET    | `/api/users`     | Get all users    | 100/15min  |
| GET    | `/api/users/:id` | Get user by ID   | 100/15min  |
| PUT    | `/api/users/:id` | Update user      | 100/15min  |
| DELETE | `/api/users/:id` | Soft delete user | 100/15min  |

#### Request Examples

**Create User:**

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -H "Accept-Language: en" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

**Get All Users:**

```bash
curl http://localhost:3000/api/users \
  -H "Accept-Language: hi"  # Use hi, en, or gu

# With pagination
curl "http://localhost:3000/api/users?page=2&limit=20"
```

**Update User:**

```bash
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "email": "jane@example.com"
  }'
```

**Delete User:**

```bash
curl -X DELETE http://localhost:3000/api/users/1
```

## Internationalization (i18n)

The API supports three languages:

- **English (en)** - Default
- **Gujarati (gu)**
- **Hindi (hi)**

### Usage

Send the `Accept-Language` header with requests:

```bash
# English
curl -H "Accept-Language: en" http://localhost:3000/api/users

# Gujarati
curl -H "Accept-Language: gu" http://localhost:3000/api/users

# Hindi
curl -H "Accept-Language: hi" http://localhost:3000/api/users
```

### Translation Files

Located in `config/i18n/{language}/`:

- `auth.json` - Authentication messages
- `error.json` - Error messages
- `server.json` - Server messages
- `user.json` - User-related messages
- `validation.json` - Validation error messages

## Common Utilities

The project includes reusable utilities for consistent development:

### REGEX Constants (`constants/regex.js`)

Centralized regex patterns:

```javascript
import { REGEX } from "./constants/regex.js";

// Use in validators
body("name").matches(REGEX.NAME);
body("password").matches(REGEX.PASSWORD.STRONG);
body("phone").matches(REGEX.PHONE.INDIA);
```

### Response Utilities (`utils/response.js`)

Standardized API responses:

```javascript
import {
  successResponse,
  createdResponse,
  notFoundResponse,
} from "./utils/response.js";

// Success with data
return successResponse(res, { message: "Success", data: user });

// Created resource
return createdResponse(res, "User created", user);

// Not found
return notFoundResponse(res, "User not found");
```

### Pagination Utilities (`utils/pagination.js`)

Built-in pagination support:

```javascript
import { getPrismaPagination, getPagination } from "./utils/pagination.js";

// Get Prisma params
const { skip, take } = getPrismaPagination(req.query);

// Get metadata
const { meta } = getPagination(req.query, totalItems);
```

**See [docs/UTILITIES.md](docs/UTILITIES.md) for complete documentation.**

## Rate Limiting

Protection against abuse with configurable rate limits:

| Limiter       | Limit        | Window     | Applied To               |
| ------------- | ------------ | ---------- | ------------------------ |
| Global        | 100 requests | 15 minutes | All `/api/*` routes      |
| Auth          | 5 requests   | 15 minutes | Login/register endpoints |
| User Creation | 3 requests   | 1 hour     | POST `/api/users`        |

When rate limit is exceeded:

```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again after 15 minutes"
}
```

## Pagination

All list endpoints support pagination via query parameters:

| Parameter | Default | Max | Description    |
| --------- | ------- | --- | -------------- |
| `page`    | 1       | -   | Page number    |
| `limit`   | 10      | 100 | Items per page |

**Example Response:**

```json
{
  "success": true,
  "count": 15,
  "data": [...],
  "pagination": {
    "currentPage": 2,
    "itemsPerPage": 15,
    "totalItems": 100,
    "totalPages": 7,
    "hasNextPage": true,
    "hasPrevPage": true,
    "nextPage": 3,
    "prevPage": 1
  }
}
```

## Validation Rules

### User Creation/Update

- **Name:**
  - Required
  - Minimum 2 characters
  - Maximum 100 characters

- **Email:**
  - Required
  - Valid email format
  - Unique in database

- **Password:**
  - Required (only for creation)
  - Minimum 8 characters
  - Must contain: uppercase, lowercase, number, special character

## Database Schema

```prisma
model User {
  id        Int       @id @default(autoincrement())
  name      String
  email     String    @unique
  password  String
  isDeleted Boolean   @default(false)
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}
```

### Soft Deletes

Users are never permanently deleted. The `DELETE` endpoint sets `isDeleted = true`, allowing:

- Data recovery if needed
- Audit trail maintenance
- Referential integrity preservation

## Development

### Project Structure

```
todo/
├── config/              # Configuration files
│   ├── database.js      # Prisma client setup
│   ├── i18n.config.js   # i18n configuration
│   ├── i18n.loader.js   # Custom translation loader
│   ├── swagger.config.js # API documentation config
│   └── i18n/            # Translation files (en, gu, hi)
├── constants/           # Application constants
│   └── regex.js         # Regex patterns
├── controller/          # Business logic
│   └── user.controller.js
├── dao/                 # Data access layer
│   └── user.dao.js
├── middleware/          # Express middleware
│   └── rateLimiter.js
├── prisma/              # Database schema
│   └── schema.prisma
├── router/              # API routes
│   └── user.route.js
├── utils/               # Utility functions
│   ├── response.js      # Response utilities
│   └── pagination.js    # Pagination utilities
├── validator/           # Validation rules
│   └── user.validator.js
├── docs/                # Documentation
│   ├── CI-CD.md
│   ├── DEPLOYMENT.md
│   ├── ENV-SECURITY.md
│   └── UTILITIES.md
├── .github/workflows/   # CI/CD pipelines
├── server.js            # Application entry point
└── package.json
```

### Available Scripts

```bash
# Development
npm run dev              # Start with nodemon (auto-reload)
npm start                # Start production server

# Code Quality
npm run lint             # Check for lint errors
npm run lint:fix         # Fix lint errors automatically
npm run format           # Format code with Prettier
npm run format:check     # Check formatting without changes

# Database
npx prisma generate      # Generate Prisma client
npx prisma db push       # Push schema to database
npx prisma studio        # Open Prisma Studio (GUI)
npx prisma migrate dev   # Create and apply migration

# Testing
npm test                 # Run tests (when implemented)

# Git Hooks
npm run prepare          # Setup Husky hooks
```

### Pre-commit Hooks

Husky automatically runs before each commit:

1. Lints staged JavaScript files
2. Formats code with Prettier
3. Prevents committing code with issues

## CI/CD Pipeline

Automated workflows with GitHub Actions:

### Main Pipeline (`ci-cd.yml`)

- **Triggers:** Push/PR to `main` or `develop`
- **Jobs:**
  - Lint & Format Check
  - Build & Test (Node 20.x, 22.x)
  - Security Audit
  - Deploy to Production (main branch only)

### PR Quality Check (`pr-check.yml`)

- Runs on all pull requests
- Posts automated comment with results
- Ensures code quality before merge

### Dependency Check (`dependency-check.yml`)

- Scheduled: Every Monday at 9:00 AM UTC
- Creates issue with outdated packages
- Helps maintain security

[View detailed CI/CD documentation](docs/CI-CD.md)

## Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/todo_db"

# Server
PORT=3000
NODE_ENV=development

# JWT (for future authentication)
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# Rate Limiting
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=15

# API Documentation
ENABLE_SWAGGER=true
```

## Security

- **Input Validation:** All inputs validated with express-validator
- **Rate Limiting:** Protection against brute force and DDoS
- **Soft Deletes:** Data safety and recovery
- **SQL Injection:** Protected by Prisma parameterized queries
- **Dependency Audits:** Automated weekly security checks

### Security Best Practices

1. Never commit `.env` file
2. Use strong `JWT_SECRET` in production
3. Enable HTTPS in production
4. Keep dependencies updated
5. Review security audit reports

## Error Handling

Consistent error response format:

```json
{
  "success": false,
  "message": "Error description in requested language",
  "errors": [
    {
      "field": "email",
      "message": "Email must be valid"
    }
  ]
}
```

HTTP Status Codes:

- `200` - Success
- `201` - Created
- `400` - Validation Error
- `404` - Not Found
- `429` - Rate Limit Exceeded
- `500` - Internal Server Error

## Performance

- **Connection Pooling:** PostgreSQL connection pool via Prisma
- **Rate Limiting:** Prevents resource exhaustion
- **Caching:** Response caching (consider implementing Redis)
- **Indexing:** Database indexes on frequently queried fields

## Testing

```bash
# Run tests (when implemented)
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong `JWT_SECRET`
- [ ] Configure `DATABASE_URL` for production database
- [ ] Set appropriate rate limits
- [ ] Disable Swagger in production (optional)
- [ ] Configure CORS for frontend domain
- [ ] Set up SSL/TLS certificates
- [ ] Configure monitoring and logging
- [ ] Run database migrations
- [ ] Set up automated backups

### Deployment Platforms

The CI/CD pipeline supports:

- Vercel
- AWS EC2
- Heroku
- Docker containers

[View deployment guide](docs/CI-CD.md#add-deployment-configuration)

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make changes and commit: `git commit -m "Add feature"`
3. Push to branch: `git push origin feature/your-feature`
4. Create Pull Request

### Code Style

- Follow ESLint rules (configured in `eslint.config.js`)
- Use Prettier for formatting
- Write meaningful commit messages
- Add JSDoc comments for functions

## Troubleshooting

### Common Issues

**Database Connection Error:**

```bash
# Check if PostgreSQL is running
# Verify DATABASE_URL in .env
# Test connection: npx prisma db push
```

**Port Already in Use:**

```bash
# Change PORT in .env
# Or kill process: npx kill-port 3000
```

**Prisma Client Not Generated:**

```bash
npx prisma generate
```

**Rate Limit During Development:**

```bash
# Adjust limits in middleware/rateLimiter.js
# Or disable: Comment out rate limiter in server.js
```

## License

ISC

## Support

For issues or questions:

- Check [CI/CD Documentation](docs/CI-CD.md)
- Review API documentation at `/api-docs`
- Open an issue on GitHub

---

**Built with ❤️ using Node.js and Express**
