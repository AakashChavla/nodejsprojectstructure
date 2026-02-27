# TODO Project Documentation

## Overview

A scalable Express.js REST API with PostgreSQL database, featuring internationalization (i18n), comprehensive validation, rate limiting, and Swagger documentation.

## Technology Stack

### Core

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express 5.2.1
- **Database**: PostgreSQL with Prisma ORM 7.4.1
- **Language**: JavaScript (ES6+)

### Key Libraries

- **Validation**: express-validator 7.3.1
- **i18n**: i18n 0.15.3 (English, Gujarati, Hindi)
- **Rate Limiting**: express-rate-limit 8.2.1
- **Documentation**: Swagger (swagger-jsdoc, swagger-ui-express)
- **Authentication**: jsonwebtoken 9.0.3
- **Database Adapter**: @prisma/adapter-pg 7.4.1
- **Security**: helmet (HTTP headers), cors (Cross-Origin Resource Sharing)
- **Logging**: morgan (HTTP request logger), uuid (request IDs)

### Development Tools

- **Linting**: ESLint 10.0.2 with Prettier integration
- **Code Formatting**: Prettier 3.8.1
- **Git Hooks**: Husky 9.1.7 with lint-staged
- **Hot Reload**: Nodemon 3.1.14

### DevOps

- **Containerization**: Docker with docker-compose
- **Environment**: dotenv for configuration management

---

## Project Structure

```
todo/
├── config/                    # Configuration files
│   ├── database.js           # Prisma client setup with PostgreSQL adapter
│   ├── i18n.config.js        # i18n initialization and configuration
│   ├── i18n.loader.js        # Custom loader for i18n JSON files
│   ├── swagger.config.js     # Swagger/OpenAPI specification
│   └── i18n/                 # Internationalization files
│       ├── en/              # English translations
│       ├── gu/              # Gujarati translations
│       └── hi/              # Hindi translations
│           ├── auth.json    # Authentication messages
│           ├── error.json   # Error messages
│           ├── server.json  # Server/system messages
│           ├── system.json  # System-level messages
│           ├── user.json    # User-related messages
│           └── validation.json # Validation error messages
│
├── constants/                # Centralized constants
│   └── regex.js             # Regular expression patterns library
│
├── controller/               # Business logic layer
│   └── user.controller.js   # User operations controller
│
├── dao/                      # Data Access Objects (Database layer)
│   └── user.dao.js          # User database operations
│
├── middleware/              # Express middlewares
│   ├── rateLimiter.js       # Rate limiting configurations (apiLimiter, authLimiter, createUserLimiter)
│   └── requestLogger.js     # UUID-based request tracking and structured logging
│
├── prisma/                  # Prisma ORM files
│   ├── schema.prisma        # Database schema definition
│   └── migrations/          # Database migration history
│
├── router/                  # API route definitions
│   └── user.route.js        # User endpoint routes with Swagger docs
│
├── utils/                   # Reusable utility functions
│   ├── pagination.js        # Pagination helpers (NestJS-style)
│   ├── response.js          # Standardized API response functions
│   └── search.js            # Search query builders for Prisma
│
├── validator/               # Input validation
│   ├── pagination.validator.js # Query parameter validation
│   └── user.validator.js    # User input validation
│
├── .env                     # Environment variables (not in git)
├── .env.example            # Environment template
├── docker-compose.yml      # Docker services configuration
├── Dockerfile              # Container definition
├── server.js               # Application entry point
└── package.json            # Dependencies and scripts
```

---

## Reusable Components

### 1. Response Utilities (`utils/response.js`)

Standardized API response functions eliminating repetitive `res.status().json()` calls.

**Available Functions:**

```javascript
// Success responses
successResponse(res, { statusCode, message, data, meta });
createdResponse(res, message, data); // 201
listResponse(res, { message, data, pagination });

// Error responses
errorResponse(res, { statusCode, message, errors, error });
notFoundResponse(res, message); // 404
validationErrorResponse(res, message, errors); // 400
conflictResponse(res, message); // 409
unauthorizedResponse(res, message); // 401
forbiddenResponse(res, message); // 403
internalErrorResponse(res, message, error); // 500
rateLimitResponse(res, message); // 429
```

**Usage Example:**

```javascript
import { createdResponse, notFoundResponse } from "../utils/response.js";

// Success with 201
return createdResponse(res, req.t("user.created"), userData);

// Error with 404
return notFoundResponse(res, req.t("user.notFound"));
```

### 2. Pagination Utilities (`utils/pagination.js`)

NestJS-style pagination with sorting and search support.

**Key Functions:**

```javascript
// Parse query parameters
parsePaginationInput(query, options);
// Returns: { page, limit, offset, sortBy, sortOrder, search }

// Generate metadata
generatePaginationMeta(options);
// Returns: { page, limit, totalItems, totalPages, itemsOnCurrentPage, hasNextPage, hasPreviousPage }

// Complete helper
getPagination(query, totalItems, itemsOnCurrentPage, options);

// Prisma-specific
getPrismaPagination(query, options);
// Returns: { skip, take, orderBy }

// Helpers
calculateTotalPages(totalItems, limit);
validatePagination(page, limit);
createPaginationLinks(options);
```

**Constants:**

```javascript
PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 10,
  MAX_LIMIT: 100,
  MIN_LIMIT: 1,
  SORT_ORDER: "DESC",
};

SORT_ORDERS = ["ASC", "DESC", "asc", "desc"];
```

**Usage Example:**

```javascript
const paginationParams = getPrismaPagination(req.query, {
  allowedSortFields: ["id", "name", "email", "createdAt"],
});

const { page, limit, search } = parsePaginationInput(req.query);
const totalItems = await dao.countUsers(search);
const users = await dao.getAllUsers(paginationParams, search);
const { meta } = getPagination(req.query, totalItems, users.length);

return listResponse(res, { data: users, pagination: meta });
```

### 3. Search Utilities (`utils/search.js`)

Prisma search query builders with case-insensitive support.

**Functions:**

```javascript
// Build search where clause
buildSearchWhere(searchTerm, searchFields);
// Returns: { OR: [{ field: { contains, mode: "insensitive" } }] }

// Combine with existing where clause
combineSearchWithWhere(baseWhere, searchTerm, searchFields);

// Build complete query options
buildPrismaQueryOptions({
  skip,
  take,
  orderBy,
  where,
  search,
  searchFields,
  select,
  include,
});
```

**Usage Example:**

```javascript
const where = buildSearchWhere(search, ["name", "email"]);
const users = await prisma.user.findMany({ where });
```

### 4. REGEX Constants (`constants/regex.js`)

Centralized validation patterns.

**Categories:**

- **User Validation**: NAME, NAME_WITH_SPECIAL
- **Email**: EMAIL
- **Password**: STRONG, MEDIUM, WEAK
- **Phone**: INTERNATIONAL, US, INDIA
- **URL**: URL pattern
- **Alphanumeric**: Various combinations
- **IDs**: MONGODB_OBJECTID, UUID
- **Date**: ISO8601, YYYY_MM_DD, DD_MM_YYYY
- **Numeric**: INTEGER, POSITIVE_INTEGER, DECIMAL, POSITIVE_DECIMAL
- **Zip Codes**: US, INDIA
- **Special**: SLUG, USERNAME, NO_SPECIAL_CHARS
- **Files**: IMAGE_EXTENSION, DOCUMENT_EXTENSION
- **Network**: IPV4, IPV6
- **Security**: HTML_TAGS, SCRIPT_TAGS

**Usage Example:**

```javascript
import { REGEX } from "../constants/regex.js";

body("password")
  .matches(REGEX.PASSWORD.STRONG)
  .withMessage(req.t("validation.passwordFormat"));
```

### 5. Pagination Validators (`validator/pagination.validator.js`)

Express-validator chains for query parameters.

**Available Validators:**

```javascript
// Full validation with sort and search
validatePaginationQuery(allowedSortFields);

// Basic pagination only
validateBasicPagination;

// Pre-configured for users
validateUserPagination;
```

**Usage Example:**

```javascript
import { validateUserPagination } from "../validator/pagination.validator.js";

router.get("/", validateUserPagination, controller.getAllUsers);
```

### 6. User Validators (`validator/user.validator.js`)

**Available Validators:**

```javascript
validateCreateUser; // For POST requests
validateUpdateUser; // For PUT requests
validateUserId; // For path parameter validation
handleValidationErrors; // Middleware to format errors
```

**Usage Example:**

```javascript
import { validateCreateUser } from "../validator/user.validator.js";

router.post("/", validateCreateUser, controller.createUser);
```

### 7. Rate Limiters (`middleware/rateLimiter.js`)

**Available Limiters:**

```javascript
apiLimiter; // 100 requests / 15 minutes (general API)
authLimiter; // 5 requests / 15 minutes (auth endpoints)
createUserLimiter; // 3 requests / hour (user creation)
```

**Usage Example:**

```javascript
import { apiLimiter, createUserLimiter } from "../middleware/rateLimiter.js";

app.use("/api", apiLimiter);
router.post("/", createUserLimiter, validateCreateUser, controller.createUser);
```

### 8. Request Logging Middleware

**Morgan HTTP Logger (`morgan`)**

Production-grade HTTP request logger with configurable formats.

**Configuration:**

```javascript
import morgan from "morgan";

// In server.js
const morganFormat = process.env.NODE_ENV === "production" ? "combined" : "dev";
app.use(morgan(morganFormat));
```

**Formats:**

- `dev` - Colored output for development (`:method :url :status :response-time ms`)
- `combined` - Apache combined format for production logs
- `common` - Apache common log format
- `short` - Shorter than default
- `tiny` - Minimal output

**Custom Request Logger (`middleware/requestLogger.js`)**

Adds UUID request IDs and structured JSON logging.

**Features:**

- Generates unique UUID for each request
- Tracks request duration
- JSON-formatted logs for parsing
- Request and response logging

**Usage:**

```javascript
import { requestLogger } from "../middleware/requestLogger.js";

app.use(requestLogger); // After Morgan

// Access request ID in controllers
const requestId = req.requestId;

// Request ID is automatically added to error responses
return internalErrorResponse(res, req.t("error.internalServer"), err.message);
// Response includes: { ..., "requestId": "uuid-here" }
```

**Log Output:**

```json
// Request log
{
  "type": "request",
  "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "timestamp": "2026-02-27T10:15:30.123Z",
  "method": "POST",
  "url": "/api/users",
  "ip": "127.0.0.1",
  "userAgent": "Mozilla/5.0..."
}

// Response log
{
  "type": "response",
  "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "timestamp": "2026-02-27T10:15:30.456Z",
  "method": "POST",
  "url": "/api/users",
  "statusCode": 201,
  "duration": "333ms"
}
```

### 9. Security Middleware

**Helmet** - Secure HTTP headers

```javascript
import helmet from "helmet";
app.use(helmet());
```

Automatically sets security headers:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- And more...

**CORS** - Cross-Origin Resource Sharing

```javascript
import cors from "cors";

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true,
  }),
);
```

---

## Architecture Patterns

### 1. Layered Architecture

```
Router → Validator → Controller → DAO → Database
          ↓              ↓
      Validation    Business Logic
```

**Responsibilities:**

- **Router**: Route definitions, Swagger docs, middleware chaining
- **Validator**: Input validation with express-validator
- **Controller**: Business logic, request/response handling
- **DAO**: Database operations, Prisma queries
- **Database**: PostgreSQL with Prisma ORM

### 2. Internationalization (i18n)

**Structure:**

```javascript
config/i18n/
  ├── en/           # English
  ├── gu/           # Gujarati
  └── hi/           # Hindi
      ├── auth.json          # Authentication messages
      ├── error.json         # Error messages (CATEGORIZED)
      │   ├── general        # General errors (internalServer, unexpected, routeNotFound)
      │   ├── rateLimit      # Rate limit errors (tooManyRequests, tooManyAuthAttempts, tooManyRegistrations)
      │   └── database       # Database errors (uniqueConstraint, recordNotFound)
      ├── server.json        # Server messages (CATEGORIZED)
      │   ├── startup        # Startup messages (running, swaggerDocs)
      │   ├── database       # Database status (connected, connectionFailed, disconnected)
      │   └── health         # Health check (ok, healthy, unhealthy)
      ├── system.json        # System messages (CATEGORIZED)
      │   └── fileSystem     # File system operations (localeDirectoryNotFound, translationFileError, localeDirectoryError)
      ├── user.json          # User messages (CATEGORIZED)
      │   ├── success        # Success messages (created, updated, deleted)
      │   └── error          # Error messages (notFound, alreadyExists, fetchError, createError, updateError, deleteError)
      └── validation.json    # Validation errors (CATEGORIZED)
          ├── common         # General validation (validationFailed)
          ├── user           # User field validation (name, email, password, userId, isEmailVerified)
          └── pagination     # Pagination validation (page, limit, sortBy, sortOrder, search)
```

**Categorized Message Structures:**

```javascript
// error.json structure
{
  "general": {
    "internalServer": "Internal server error",
    "unexpected": "Unexpected error occurred:",
    "routeNotFound": "Route not found"
  },
  "rateLimit": {
    "tooManyRequests": "Too many requests from this IP...",
    "tooManyAuthAttempts": "Too many authentication attempts...",
    "tooManyRegistrations": "Too many accounts created..."
  },
  "database": {
    "uniqueConstraint": "A record with this value already exists",
    "recordNotFound": "The requested record was not found"
  }
}

// server.json structure
{
  "startup": {
    "running": "🚀 Server running on http://localhost:{{port}}",
    "swaggerDocs": "📚 Swagger Docs: http://localhost:{{port}}/api-docs"
  },
  "database": {
    "connected": "✅ Database connected successfully!",
    "connectionFailed": "❌ Database connection failed:",
    "disconnected": "🔌 Database disconnected."
  },
  "health": {
    "ok": "Server is running",
    "healthy": "Server is healthy and running normally",
    "unhealthy": "Server is unhealthy - database connection failed"
  }
}

// user.json structure
{
  "success": {
    "created": "User created successfully",
    "updated": "User updated successfully",
    "deleted": "User deleted successfully"
  },
  "error": {
    "notFound": "User not found",
    "alreadyExists": "User with this email already exists",
    "fetchError": "Error fetching user",
    "createError": "Error creating user",
    "updateError": "Error updating user",
    "deleteError": "Error deleting user"
  }
}

// validation.json structure
{
  "common": {
    "validationFailed": "Validation failed"
  },
  "user": {
    "nameRequired": "Name is required",
    "emailRequired": "Email is required",
    "passwordRequired": "Password is required",
    // ... more user validation messages
  },
  "pagination": {
    "pageInteger": "Page must be an integer number at least 1",
    "limitRange": "Limit must be between 1 and 100",
    // ... more pagination validation messages
  }
}

// system.json structure
{
  "fileSystem": {
    "localeDirectoryNotFound": "Locale directory not found: {{path}}",
    "translationFileError": "Error loading translation file {{file}}: {{error}}",
    "localeDirectoryError": "Error reading locale directory {{path}}: {{error}}"
  }
}
```

**Usage:**

```javascript
// Server-side (without request context)
console.log(i18n.__("server.startup.running", { port: PORT }));
console.log(i18n.__("server.database.connected"));

// Request-based (with request context)
return createdResponse(res, req.t("user.success.created"), userData);
return notFoundResponse(res, req.t("user.error.notFound"));
return conflictResponse(res, req.t("error.database.uniqueConstraint"));

// Error handling
console.error(req.t("error.general.unexpected"), err);
return internalErrorResponse(res, req.t("error.general.internalServer"), err.message);

// Rate limiting
return rateLimitResponse(res, req.t("error.rateLimit.tooManyRequests"));

// Validators with categorized keys
.withMessage((value, { req }) => req.t("validation.user.nameRequired"))
.withMessage((value, { req }) => req.t("validation.pagination.pageInteger"))
.withMessage((value, { req }) => req.t("validation.common.validationFailed"))
```

**Query Parameter:**

```
GET /api/users?lang=hi
```

### 3. Error Handling Pattern

```javascript
try {
  // Operations
  return successResponse(res, { data });
} catch (error) {
  console.error(req.t("user.fetchError"), error);
  return internalErrorResponse(
    res,
    req.t("error.internalServer"),
    error.message,
  );
}
```

### 4. Validation Pattern

```javascript
export const validateCreateUser = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage((value, { req }) => req.t("validation.nameRequired"))
    .isLength({ min: 2, max: 100 })
    .withMessage((value, { req }) => req.t("validation.nameLength"))
    .matches(REGEX.NAME)
    .withMessage((value, { req }) => req.t("validation.nameFormat")),

  handleValidationErrors,
];
```

### 5. DAO Pattern

```javascript
export class UserDAO {
  async createUser(userData) {
    return await prisma.user.create({ data, select });
  }

  async findUserById(id) {
    return await prisma.user.findFirst({ where: { id, deletedAt: null } });
  }

  async getAllUsers(pagination, search) {
    const where = { deletedAt: null };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }
    return await prisma.user.findMany({ where, ...pagination });
  }

  async deleteUser(id) {
    return await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
```

---

## API Response Format

### Success Response

```json
{
  "success": true,
  "message": "User created successfully",
  "data": { ... }
}
```

### List Response

```json
{
  "success": true,
  "count": 10,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "totalItems": 100,
    "totalPages": 10,
    "itemsOnCurrentPage": 10,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ]
}
```

---

## Database Schema

### User Model

```prisma
model User {
  id              String    @id @default(uuid(7))
  name            String
  email           String
  password        String
  isEmailVerified String
  createdAt       DateTime  @default(now())
  updateAt        DateTime  @updatedAt
  deletedAt       DateTime?  // Soft delete
}
```

**Features:**

- UUID(7) for IDs
- Soft delete with `deletedAt`
- Timestamp tracking (createdAt, updateAt)

---

## Environment Configuration

### Required Variables

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/todo

# Docker PostgreSQL
POSTGRES_USER=postgres
POSTGRES_PASSWORD=1234
POSTGRES_DB=todo
POSTGRES_PORT=5432

# Server
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your-secret-key-min-32-chars
JWT_EXPIRES_IN=7d

# Rate Limiting
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=15

# Features
ENABLE_SWAGGER=true
LOG_LEVEL=info
```

---

## Available Scripts

```bash
# Development
npm run dev          # Start with nodemon (hot reload)
npm start           # Production start

# Code Quality
npm run lint        # Check for errors
npm run lint:fix    # Auto-fix errors
npm run format      # Format all files
npm run format:check # Check formatting

# Database
npx prisma migrate dev    # Create and apply migration
npx prisma migrate reset  # Reset database
npx prisma studio        # Open Prisma Studio GUI
npx prisma generate      # Generate Prisma Client

# Git Hooks
npm run prepare     # Setup husky
```

---

## Docker Setup

### Services

```yaml
services:
  postgres: # PostgreSQL 17-alpine
  app: # Node.js application
```

### Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild
docker-compose up -d --build
```

---

## API Documentation

**Swagger UI**: `http://localhost:3000/api-docs`
**Swagger JSON**: `http://localhost:3000/api-docs.json`

### Available Endpoints

**Users:**

- `POST /api/users` - Create user (rate limited: 3/hour)
- `GET /api/users` - List users with pagination/search/sort
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Soft delete user

**Health:**

- `GET /health` - Health check with i18n support

**Query Parameters:**

- `lang` - Language (en, gu, hi)
- `page` - Page number (default: 1)
- `limit` - Items per page (1-100, default: 10)
- `sortBy` - Sort field (id, name, email, createdAt, updatedAt)
- `sortOrder` - Sort direction (ASC, DESC)
- `search` - Search term (searches in name, email)

---

## Soft Delete Implementation

All delete operations are soft deletes:

```javascript
// Instead of deleting
await prisma.user.delete({ where: { id } });

// We update deletedAt
await prisma.user.update({
  where: { id },
  data: { deletedAt: new Date() },
});

// All queries filter by deletedAt: null
const user = await prisma.user.findFirst({
  where: { id, deletedAt: null },
});
```

---

## i18n Message Structure

### Namespace Convention

```
namespace.key
```

**Examples:**

- `validation.nameRequired`
- `user.created`
- `error.internalServer`
- `server.running`

### File Organization

- `auth.json` - Login, logout, token messages
- `error.json` - General error messages
- `server.json` - Server status messages
- `system.json` - System-level messages (file loading, etc.)
- `user.json` - User CRUD operation messages
- `validation.json` - Input validation messages

---

## Security Features

1. **Rate Limiting**: Prevents brute force and DDoS
2. **Input Validation**: Express-validator with custom patterns
3. **XSS Protection**: HTML tag removal in REGEX utilities
4. **Soft Deletes**: Data preservation and recovery
5. **Environment Variables**: Sensitive data in .env
6. **Docker Isolation**: Containerized deployment
7. **JWT Support**: Token-based authentication ready

---

## Code Quality Tools

### ESLint Configuration

- Prettier integration
- ES6+ module support
- Consistent code style enforcement

### Pre-commit Hooks (Husky)

1. Lints staged JavaScript files
2. Formats code with Prettier
3. Prevents bad commits

### Lint-staged Rules

```javascript
"*.js": ["eslint --fix", "prettier --write"]
"*.{json,md}": ["prettier --write"]
```

---

## Development Workflow

1. **Branch from main**
2. **Make changes**
3. **Pre-commit hooks run automatically**
   - ESLint fixes issues
   - Prettier formats code
4. **Commit passes only if linting succeeds**
5. **Push and create PR**

---

## Best Practices

### 1. Always use reusable utilities

```javascript
// ❌ Don't
res.status(201).json({ success: true, message: "Created", data });

// ✅ Do
return createdResponse(res, req.t("user.created"), data);
```

### 2. Use i18n for all messages

```javascript
// ❌ Don't
console.error("Database connection failed");

// ✅ Do
console.error(i18n.__("server.dbConnectionFailed"));
```

### 3. Leverage constants

```javascript
// ❌ Don't
.matches(/^[a-zA-Z\s]+$/)

// ✅ Do
.matches(REGEX.NAME)
```

### 4. Use DAO for database access

```javascript
// ❌ Don't (in controller)
const user = await prisma.user.findFirst({ where: { id } });

// ✅ Do
const user = await userDAO.findUserById(id);
```

### 5. Validate with express-validator

```javascript
// Use pre-built validators
router.post("/", validateCreateUser, controller.createUser);
```

### 6. Return appropriate responses

```javascript
// Not found
if (!user) return notFoundResponse(res, req.t("user.notFound"));

// Conflict
if (existingUser) return conflictResponse(res, req.t("user.alreadyExists"));

// Success
return successResponse(res, { data: user });
```

---

## Performance Considerations

1. **Pagination**: Always paginate list endpoints
2. **Select Fields**: Only query needed fields in Prisma
3. **Indexes**: Add database indexes on frequently queried fields
4. **Rate Limiting**: Protect endpoints from abuse
5. **Connection Pooling**: PostgreSQL adapter uses connection pool

---

## Future Enhancements

- [ ] Authentication middleware with JWT
- [ ] Role-based access control (RBAC)
- [ ] File upload support
- [ ] Email service integration
- [ ] Background job processing
- [ ] Caching layer (Redis)
- [ ] API versioning
- [ ] WebSocket support
- [ ] Comprehensive test suite
- [ ] CI/CDline
- [ ] Monitoring and logging service

---

## Support & Contrib pipeution

Refer to [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.

---

**Last Updated**: February 2026  
**Version**: 1.0.0
