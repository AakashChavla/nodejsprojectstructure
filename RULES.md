# Development Rules & Guidelines

## Table of Contents

1. [Project Conventions](#project-conventions)
2. [Code Organization](#code-organization)
3. [Naming Conventions](#naming-conventions)
4. [Internationalization (i18n) Rules](#internationalization-i18n-rules)
5. [Validation Rules](#validation-rules)
6. [Response Format Rules](#response-format-rules)
7. [Error Handling Rules](#error-handling-rules)
8. [Database Access Rules](#database-access-rules)
9. [API Design Rules](#api-design-rules)
10. [Security Rules](#security-rules)
11. [Code Quality Rules](#code-quality-rules)
12. [Git Workflow Rules](#git-workflow-rules)
13. [Documentation Rules](#documentation-rules)

---

## Project Conventions

### Module System

- **MUST** use ES6+ modules (`import/export`)
- **NEVER** use CommonJS (`require/module.exports`)

```javascript
// ✅ Correct
import express from "express";
export const myFunction = () => {};

// ❌ Wrong
const express = require("express");
module.exports = { myFunction };
```

### File Extensions

- JavaScript files: `.js`
- Configuration files: `.js` or `.json`
- TypeScript: Not used in this project

---

## Code Organization

### Directory Structure Rules

#### 1. Router Layer (`router/`)

**MUST:**

- Define route paths only
- Chain middlewares in correct order: rate limiter → validator → controller
- Include Swagger/JSDoc documentation for each endpoint
- Use router instances, not app directly
- Export default router

```javascript
// ✅ Correct
import express from "express";
import controller from "../controller/user.controller.js";
import { validateCreateUser } from "../validator/user.validator.js";
import { createUserLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
 *     ...
 */
router.post(
  "/",
  createUserLimiter,
  validateCreateUser,
  controller.createUser.bind(controller),
);

export default router;
```

**MUST NOT:**

- Implement business logic in routes
- Make database calls in routes
- Handle validation logic in routes

#### 2. Validator Layer (`validator/`)

**MUST:**

- Use `express-validator` for all input validation
- Use i18n for error messages via `req.t()`
- Group validation rules into arrays
- Export validation middleware chains
- Include `handleValidationErrors` middleware

```javascript
// ✅ Correct
import { body, param, query } from "express-validator";
import { REGEX } from "../constants/regex.js";

export const validateCreateUser = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage((value, { req }) => req.t("validation.nameRequired"))
    .isLength({ min: 2, max: 100 })
    .withMessage((value, { req }) => req.t("validation.nameLength"))
    .matches(REGEX.NAME)
    .withMessage((value, { req }) => req.t("validation.nameFormat")),

  body("email")
    .trim()
    .notEmpty()
    .withMessage((value, { req }) => req.t("validation.emailRequired"))
    .isEmail()
    .withMessage((value, { req }) => req.t("validation.emailInvalid"))
    .normalizeEmail(),

  handleValidationErrors,
];
```

**MUST NOT:**

- Hardcode error messages
- Implement business logic in validators
- Access database in validators

#### 3. Controller Layer (`controller/`)

**MUST:**

- Implement business logic only
- Use DAO for database operations
- Use response utilities from `utils/response.js`
- Use i18n for messages via `req.t()`
- Handle errors with try-catch
- Log errors with i18n messages

```javascript
// ✅ Correct
import userDAO from "../dao/user.dao.js";
import {
  createdResponse,
  notFoundResponse,
  internalErrorResponse,
} from "../utils/response.js";

export class UserController {
  async createUser(req, res) {
    try {
      const { name, email, password } = req.body;

      // Business logic
      const existingUser = await userDAO.findUserByEmail(email);
      if (existingUser) {
        return conflictResponse(res, req.t("user.alreadyExists"));
      }

      const user = await userDAO.createUser({ name, email, password });
      return createdResponse(res, req.t("user.created"), user);
    } catch (error) {
      console.error(req.t("user.createError"), error);
      return internalErrorResponse(
        res,
        req.t("error.internalServer"),
        error.message,
      );
    }
  }
}

export default new UserController();
```

**MUST NOT:**

- Write raw Prisma queries in controllers
- Use `res.status().json()` directly (use response utilities)
- Hardcode messages
- Skip error handling

#### 4. DAO Layer (`dao/`)

**MUST:**

- Handle all database operations
- Use Prisma client exclusively
- Filter soft-deleted records (`deletedAt: null`)
- Use select to limit returned fields
- Export DAO instance as default
- Use class pattern with methods

```javascript
// ✅ Correct
import prisma from "../config/database.js";

export class UserDAO {
  async findUserById(id) {
    return await prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updateAt: true,
      },
    });
  }

  async deleteUser(id) {
    return await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}

export default new UserDAO();
```

**MUST NOT:**

- Implement business logic in DAO
- Handle HTTP responses in DAO
- Use console.log for errors (throw instead)
- Return hard-deleted records

---

## Naming Conventions

### Files

- **Kebab-case** for file names: `user-controller.js`, `rate-limiter.js`
- **Descriptive** names indicating purpose: `user.validator.js`, `pagination.js`

### Variables & Functions

- **camelCase** for variables and functions: `getUserById`, `totalItems`
- **PascalCase** for classes: `UserController`, `UserDAO`
- **SCREAMING_SNAKE_CASE** for constants: `PAGINATION_DEFAULTS`, `REGEX`

```javascript
// ✅ Correct
const userName = "John";
const RATE_LIMIT_MAX = 100;
class UserService {}
function getUserById(id) {}

// ❌ Wrong
const user_name = "John";
const rateLimitMax = 100;
class userService {}
function get_user_by_id(id) {}
```

### Database Models

- **PascalCase** singular: `User`, `Post`, `Comment`

### API Endpoints

- **Kebab-case** with plural resources: `/api/users`, `/api/user-profiles`
- **RESTful** resource naming

---

## Internationalization (i18n) Rules

### Message Key Convention

**MUST** use namespace.category.key format for ALL categorized files:

```
namespace.category.messageKey
```

**Examples:**

- `validation.user.nameRequired` - User field validation
- `validation.pagination.pageInteger` - Pagination validation
- `validation.common.validationFailed` - General validation
- `error.general.internalServer` - General error
- `error.rateLimit.tooManyRequests` - Rate limit error
- `error.database.uniqueConstraint` - Database error
- `server.startup.running` - Server startup message
- `server.database.connected` - Database connection message
- `server.health.healthy` - Health check message
- `user.success.created` - User success message
- `user.error.notFound` - User error message
- `system.fileSystem.localeDirectoryNotFound` - System file operation

### File Organization

**MUST** organize by category with nested structure:

#### 1. **error.json** - Error messages (CATEGORIZED)
- `general` - General errors (internalServer, unexpected, routeNotFound)
- `rateLimit` - Rate limit errors (tooManyRequests, tooManyAuthAttempts, tooManyRegistrations)
- `database` - Database errors (uniqueConstraint, recordNotFound)

#### 2. **server.json** - Server messages (CATEGORIZED)
- `startup` - Startup messages (running, swaggerDocs)
- `database` - Database status (connected, connectionFailed, disconnected)
- `health` - Health check (ok, healthy, unhealthy)

#### 3. **user.json** - User messages (CATEGORIZED)
- `success` - Success messages (created, updated, deleted)
- `error` - Error messages (notFound, alreadyExists, fetchError, createError, updateError, deleteError)

#### 4. **validation.json** - Validation messages (CATEGORIZED)
- `common` - General validation (validationFailed)
- `user` - User field validation (name, email, password, userId, isEmailVerified)
- `pagination` - Pagination validation (page, limit, sortBy, sortOrder, search)

#### 5. **system.json** - System messages (CATEGORIZED)
- `fileSystem` - File system operations (localeDirectoryNotFound, translationFileError, localeDirectoryError)

#### 6. **auth.json** - Authentication/authorization messages (NOT YET CATEGORIZED)

### Categorized JSON Structures

**MUST** maintain these structures across ALL languages (en, gu, hi):

#### error.json Structure

```json
{
  "general": {
    "internalServer": "Internal server error",
    "unexpected": "Unexpected error occurred:",
    "routeNotFound": "Route not found"
  },
  "rateLimit": {
    "tooManyRequests": "Too many requests from this IP, please try again later.",
    "tooManyAuthAttempts": "Too many authentication attempts, please try again later.",
    "tooManyRegistrations": "Too many accounts created from this IP, please try again later."
  },
  "database": {
    "uniqueConstraint": "A record with this value already exists",
    "recordNotFound": "The requested record was not found"
  }
}
```

#### server.json Structure

```json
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
```

#### user.json Structure

```json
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
```

#### validation.json Structure

```json
{
  "common": {
    "validationFailed": "Validation failed"
  },
  "user": {
    "nameRequired": "Name is required",
    "emailRequired": "Email is required",
    "emailInvalid": "Please provide a valid email address",
    "passwordRequired": "Password is required",
    "passwordLength": "Password must be at least 8 characters long",
    "passwordFormat": "Password must contain uppercase, lowercase, number, and special character",
    "isEmailVerifiedFormat": "isEmailVerified must be a boolean value",
    "userIdRequired": "User ID is required",
    "userIdInvalid": "User ID must be a valid string"
  },
  "pagination": {
    "pageInteger": "Page must be an integer number at least 1",
    "limitRange": "Limit must be between 1 and 100",
    "sortByString": "sortBy must be a valid string field name",
    "sortByInvalid": "sortBy must be a valid field name",
    "sortOrderString": "sortOrder must be a string",
    "sortOrderInvalid": "sortOrder must be either ASC or DESC",
    "searchString": "Search must be a string value",
    "searchLength": "Search must be between 1 and 255 characters"
  }
}
```

#### system.json Structure

```json
{
  "fileSystem": {
    "localeDirectoryNotFound": "Locale directory not found: {{path}}",
    "translationFileError": "Error loading translation file {{file}}: {{error}}",
    "localeDirectoryError": "Error reading locale directory {{path}}: {{error}}"
  }
}
```

### Usage Rules

#### Rule 1: Use `i18n.__()` for server-side messages (no request context)

```javascript
// ✅ Correct - Server startup
import i18n from "./config/i18n.config.js";
console.log(i18n.__("server.startup.running", { port: PORT }));
console.log(i18n.__("server.database.connected"));
console.error(i18n.__("server.database.connectionFailed"), error);
```

#### Rule 2: Use `req.t()` for request-based messages with nested keys

```javascript
// ✅ Correct - User messages
return createdResponse(res, req.t("user.success.created"), userData);
return notFoundResponse(res, req.t("user.error.notFound"));
return conflictResponse(res, req.t("user.error.alreadyExists"));

// ✅ Correct - Error messages
console.error(req.t("error.general.unexpected"), error);
return internalErrorResponse(res, req.t("error.general.internalServer"), err.message);
return conflictResponse(res, req.t("error.database.uniqueConstraint"));
return notFoundResponse(res, req.t("error.database.recordNotFound"));

// ✅ Correct - Rate limit messages
return rateLimitResponse(res, req.t("error.rateLimit.tooManyRequests"));

// ✅ Correct - Health check messages
message: req.t("server.health.healthy")
message: req.t("server.health.unhealthy")

// ✅ Correct - Categorized validation messages
.withMessage((value, { req }) => req.t("validation.user.nameRequired"))
.withMessage((value, { req }) => req.t("validation.pagination.pageInteger"))
.withMessage((value, { req }) => req.t("validation.common.validationFailed"))
```

#### Rule 3: NEVER hardcode user-facing messages

```javascript
// ❌ Wrong
return res.status(404).json({ message: "User not found" });

// ✅ Correct
return notFoundResponse(res, req.t("user.error.notFound"));
```

#### Rule 4: Add translations to ALL supported languages

When adding a new message key to any JSON file:

- **MUST** also add to corresponding Gujarati file (`gu/`)
- **MUST** also add to corresponding Hindi file (`hi/`)
- **MUST** maintain the same category structure across all languages
- **MUST** place the key in the correct category

#### Rule 5: Use fallback pattern in validators for robustness

```javascript
.withMessage((value, { req }) =>
  req.t ? req.t("validation.user.nameRequired") : "Name is required"
)
```

### Language Query Parameter

- Support `?lang=en`, `?lang=gu`, `?lang=hi`
- Default to English if invalid language specified

### Category Guidelines for New Messages

When adding new validation messages, categorize them:

- **common** - Generic validation errors not specific to any entity
- **user** - User entity field validation
- **pagination** - Query parameter validation (page, limit, sort, search)
- **{entity}** - Create new category for new entities (e.g., `post`, `comment`)

---

## Validation Rules

### Rule 1: Use express-validator chains

**MUST** use validation chains, not custom middleware:

```javascript
// ✅ Correct
export const validateUser = [
  body("email").isEmail().normalizeEmail(),
  body("age").isInt({ min: 18 }),
  handleValidationErrors,
];
```

### Rule 2: Leverage REGEX constants

**MUST** use patterns from `constants/regex.js`:

```javascript
// ✅ Correct
import { REGEX } from "../constants/regex.js";
body("password").matches(REGEX.PASSWORD.STRONG);

// ❌ Wrong
body("password").matches(/^(?=.*[a-z])(?=.*[A-Z]).*$/);
```

### Rule 3: Sanitize input

**MUST** use sanitizers where applicable:

- `.trim()` for strings
- `.normalizeEmail()` for emails
- `.toInt()` for numbers
- `.toUpperCase()` or `.toLowerCase()` for case normalization

### Rule 4: Chain validations logically

Order of validation:

1. Type check (`.isString()`, `.isInt()`)
2. Presence check (`.notEmpty()`)
3. Format check (`.isEmail()`, `.matches()`)
4. Length/range check (`.isLength()`, `.min()`, `.max()`)
5. Custom validation (`.custom()`)

### Rule 5: Use pre-built validators

**PREFER** existing validators over creating new ones:

```javascript
// ✅ Correct
import { validateCreateUser } from "../validator/user.validator.js";
router.post("/", validateCreateUser, controller.createUser);
```

### Rule 6: Validate query parameters

**MUST** validate pagination/search params:

```javascript
import { validateUserPagination } from "../validator/pagination.validator.js";
router.get("/", validateUserPagination, controller.getAllUsers);
```

---

## Response Format Rules

### Rule 1: NEVER use `res.status().json()` directly

**MUST** use response utilities from `utils/response.js`:

```javascript
// ❌ Wrong
res.status(201).json({ success: true, message: "Created", data: user });

// ✅ Correct
return createdResponse(res, req.t("user.created"), user);
```

### Rule 2: Use appropriate response function

Match HTTP status to function:

- **200**: `successResponse()` or `listResponse()`
- **201**: `createdResponse()`
- **400**: `validationErrorResponse()`
- **401**: `unauthorizedResponse()`
- **403**: `forbiddenResponse()`
- **404**: `notFoundResponse()`
- **409**: `conflictResponse()`
- **429**: `rateLimitResponse()`
- **500**: `internalErrorResponse()`

### Rule 3: Include i18n messages

All responses **MUST** use i18n:

```javascript
// ✅ Correct
return successResponse(res, {
  message: req.t("user.updated"),
  data: updatedUser,
});
```

### Rule 4: List responses must include pagination

```javascript
// ✅ Correct
return listResponse(res, {
  data: users,
  pagination: meta,
});

// ❌ Wrong
return successResponse(res, { data: users });
```

### Rule 5: Error responses in development

Only include error details in development:

```javascript
// Automatic in response utilities
if (error && process.env.NODE_ENV === "development") {
  response.error = error;
}
```

---

## Error Handling Rules

### Rule 1: Always use try-catch in controllers

```javascript
// ✅ Correct
async createUser(req, res) {
  try {
    // Operations
    return createdResponse(res, req.t("user.created"), user);
  } catch (error) {
    console.error(req.t("user.createError"), error);
    return internalErrorResponse(res, req.t("error.internalServer"), error.message);
  }
}
```

### Rule 2: Log errors with i18n

```javascript
// ✅ Correct
console.error(req.t("user.fetchError"), error);

// ❌ Wrong
console.error("Error fetching user:", error);
```

### Rule 3: Return appropriate error responses

Check conditions and return early:

```javascript
// ✅ Correct
if (!user) {
  return notFoundResponse(res, req.t("user.notFound"));
}

if (existingUser) {
  return conflictResponse(res, req.t("user.alreadyExists"));
}
```

### Rule 4: Include validation errors in response

```javascript
// Handled automatically by handleValidationErrors
return res.status(400).json({
  success: false,
  message: req.t("validation.validationFailed"),
  errors: errors.array().map((err) => ({
    field: err.path,
    message: err.msg,
  })),
});
```

---

## Database Access Rules

### Rule 1: ALWAYS use DAO, never Prisma directly in controllers

```javascript
// ❌ Wrong (in controller)
const user = await prisma.user.findFirst({ where: { id } });

// ✅ Correct
const user = await userDAO.findUserById(id);
```

### Rule 2: ALWAYS filter soft-deleted records

```javascript
// ✅ Correct
where: { id, deletedAt: null }

// ❌ Wrong
where: { id }
```

### Rule 3: Use select to limit fields

Only query fields you need:

```javascript
// ✅ Correct
select: {
  id: true,
  name: true,
  email: true,
}

// ❌ Wrong (returns password, all fields)
// No select specified
```

### Rule 4: Soft delete, never hard delete

```javascript
// ✅ Correct
async deleteUser(id) {
  return await prisma.user.update({
    where: { id },
    data: { deletedAt: new Date() }
  });
}

// ❌ Wrong
async deleteUser(id) {
  return await prisma.user.delete({ where: { id } });
}
```

### Rule 5: Use search utilities for search queries

```javascript
// ✅ Correct
import { buildSearchWhere } from "../utils/search.js";

const where = { deletedAt: null };
if (search) {
  where.OR = [
    { name: { contains: search, mode: "insensitive" } },
    { email: { contains: search, mode: "insensitive" } },
  ];
}
```

### Rule 6: Use pagination utilities

```javascript
// ✅ Correct
const paginationParams = getPrismaPagination(req.query, {
  allowedSortFields: ["id", "name", "email", "createdAt"],
});

await prisma.user.findMany({
  ...paginationParams,
  where,
});
```

---

## API Design Rules

### Rule 1: RESTful resource naming

- Use plural nouns: `/api/users`, not `/api/user`
- Use HTTP methods correctly:
  - `GET` - Retrieve
  - `POST` - Create
  - `PUT` - Update/Replace
  - `DELETE` - Delete

### Rule 2: Support pagination on list endpoints

**MUST** support:

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)

**SHOULD** support:

- `sortBy` - Sort field
- `sortOrder` - ASC or DESC
- `search` - Search term

### Rule 3: Support i18n via query parameter

```
GET /api/users?lang=hi
```

### Rule 4: Rate limit all endpoints

- Global API: 100 req/15min
- Auth endpoints: 5 req/15min
- Create operations: 3 req/hour

```javascript
// ✅ Correct
app.use("/api", apiLimiter);
router.post("/", createUserLimiter, validateCreateUser, controller.createUser);
```

### Rule 5: Document all endpoints with Swagger

**MUST** include JSDoc for Swagger:

```javascript
/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     parameters:
 *       - $ref: '#/components/parameters/langQuery'
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of users
 */
```

---

## Security Rules

### Rule 1: NEVER commit .env file

- Use `.env.example` as template
- Add `.env` to `.gitignore`

### Rule 2: Validate ALL user input

- **NEVER** trust client data
- Validate before processing

### Rule 3: Sanitize user input

Use express-validator sanitizers:

```javascript
body("name").trim().escape();
body("email").normalizeEmail();
```

### Rule 4: Use environment variables for secrets

```javascript
// ✅ Correct
const secret = process.env.JWT_SECRET;

// ❌ Wrong
const secret = "hardcoded-secret-key";
```

### Rule 5: Implement rate limiting

Protect all public endpoints.

### Rule 6: Use soft deletes

Preserve data, don't hard delete.

### Rule 7: Hash passwords (when implemented)

**NEVER** store plain text passwords:

```javascript
// Future implementation
import bcrypt from "bcrypt";
const hashedPassword = await bcrypt.hash(password, 10);
```

### Rule 8: Use security middleware

**MUST** implement:

- **Helmet** - Secure HTTP headers
- **CORS** - Cross-Origin Resource Sharing configuration

```javascript
import helmet from "helmet";
import cors from "cors";

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true,
  }),
);
```

---

## Middleware & Logging Rules

### Rule 1: Use Morgan for HTTP request logging

**MUST** configure Morgan for production-grade logging:

```javascript
import morgan from "morgan";

const morganFormat = process.env.NODE_ENV === "production" ? "combined" : "dev";
app.use(morgan(morganFormat));
```

**Available formats:**

- `dev` - Development (colored, concise)
- `combined` - Production (Apache combined log format)
- `common` - Apache common log format
- `tiny` - Minimal output

### Rule 2: Add request IDs with custom logger

**MUST** use custom requestLogger middleware for structured logging:

```javascript
import { requestLogger } from "./middleware/requestLogger.js";

app.use(requestLogger); // After Morgan
```

**Benefits:**

- Generates unique UUID for each request
- Tracks request duration
- JSON-formatted logs for parsing
- Request ID automatically added to error responses

### Rule 3: Middleware order MUST be correct

```javascript
// ✅ Correct order
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet()); // Security headers first
app.use(cors()); // CORS configuration
app.use(morgan(morganFormat)); // HTTP request logging
app.use(requestLogger); // Custom request ID logging
app.use(i18n.init); // i18n middleware
// ... Swagger docs
app.use("/api", apiLimiter); // Rate limiter
// ... Routes
// ... 404 handler
// ... Error handler (MUST be last)
```

### Rule 4: Access request ID in controllers

```javascript
// ✅ Correct - Request ID available in req
const requestId = req.requestId;

// Error responses automatically include requestId
return internalErrorResponse(res, req.t("error.internalServer"), err.message);
// Response: { "success": false, "message": "...", "requestId": "uuid-here" }
```

### Rule 5: Log errors with context

**MUST** include request ID and meaningful messages:

```javascript
// ✅ Correct
console.error(req.t("error.unexpected"), {
  requestId: req.requestId,
  error: err.message,
  stack: err.stack,
});

// ❌ Wrong
console.error(err);
```

---

## Code Quality Rules

### Rule 1: ESLint MUST pass

```bash
npm run lint  # Must exit with 0
```

### Rule 2: Prettier MUST format all code

```bash
npm run format
```

### Rule 3: Use consistent imports

Order imports logically:

1. External packages
2. Internal config/database
3. Internal utilities
4. Internal validators/middlewares
5. Internal controllers/DAOs

```javascript
// ✅ Correct
import express from "express";
import { connectDB } from "./config/database.js";
import { successResponse } from "./utils/response.js";
import { validateUser } from "./validator/user.validator.js";
import userController from "./controller/user.controller.js";
```

### Rule 4: Keep comments concise

```javascript
// ✅ Correct - Short, descriptive
// Parse pagination parameters
const { page, limit } = parsePaginationInput(req.query);

// ❌ Wrong - Overly verbose
/**
 * This function parses the pagination input from the request query
 * parameters and returns an object containing the page number and limit
 * @param {Object} query - The request query object
 * @returns {Object} The parsed pagination parameters
 */
const { page, limit } = parsePaginationInput(req.query);
```

### Rule 5: Prefer arrow functions for non-method functions

```javascript
// ✅ Correct
export const parsePaginationInput = (query) => { ... };

// ❌ Avoid (except for class methods)
export function parsePaginationInput(query) { ... }
```

### Rule 6: Use destructuring

```javascript
// ✅ Correct
const { name, email } = req.body;

// ❌ Less preferred
const name = req.body.name;
const email = req.body.email;
```

---

## Git Workflow Rules

### Rule 1: Husky pre-commit hooks MUST pass

Before every commit:

1. ESLint runs and auto-fixes
2. Prettier formats code
3. If errors remain, commit is blocked

### Rule 2: Use meaningful commit messages

```
feat: Add user search functionality
fix: Correct pagination offset calculation
docs: Update API documentation
refactor: Simplify response utilities
```

### Rule 3: Lint-staged only affects staged files

Husky only runs on files you've staged for commit.

### Rule 4: Branch naming

- Feature: `feature/user-authentication`
- Bug fix: `fix/pagination-error`
- Hotfix: `hotfix/security-patch`

---

## Documentation Rules

### Rule 1: Update PROJECT.md when adding features

Document new reusable utilities, patterns, or architecture changes.

### Rule 2: Update RULES.md for new conventions

If establishing a new pattern, document it.

### Rule 3: Keep README.md up-to-date

Update installation, setup, and quick-start sections.

### Rule 4: Document all Swagger endpoints

Every route **MUST** have Swagger JSDoc.

### Rule 5: Keep .env.example synchronized

When adding new environment variables, update `.env.example`.

---

## Testing Rules (Future)

When implementing tests:

- Use Jest or Mocha
- Aim for 80%+ code coverage
- Write unit tests for utilities
- Write integration tests for APIs
- Mock database calls in unit tests
- Use test database for integration tests

---

## Performance Best Practices

### Rule 1: Always paginate list endpoints

Never return unbounded result sets.

### Rule 2: Use database indexes

Add indexes to frequently queried fields:

```prisma
model User {
  email String @unique
  @@index([createdAt])
}
```

### Rule 3: Select only needed fields

Don't query entire models if you only need a few fields.

### Rule 4: Use connection pooling

Already configured via `@prisma/adapter-pg`.

---

## Deployment Rules (Future)

- Use environment-specific .env files
- Run migrations before deployment
- Build optimized production images
- Use process managers (PM2, Docker)
- Enable production logging
- Set NODE_ENV=production
- Use HTTPS in production
- Monitor error rates and performance

---

## Summary Checklist

Before submitting code, verify:

- [ ] ESLint passes (`npm run lint`)
- [ ] Code is formatted (`npm run format`)
- [ ] All messages use i18n (no hardcoded strings)
- [ ] Response utilities used (no direct `res.status().json()`)
- [ ] DAO used for database access (no Prisma in controllers)
- [ ] Input validated with express-validator
- [ ] Errors logged with i18n
- [ ] Soft deletes implemented (`deletedAt`)
- [ ] Pagination implemented on list endpoints
- [ ] Rate limiting applied
- [ ] Swagger documentation added
- [ ] Environment variables used for config
- [ ] New i18n keys added to all languages (en, gu, hi)
- [ ] Pre-commit hooks pass

---

**Last Updated**: February 2026  
**Version**: 1.0.0
