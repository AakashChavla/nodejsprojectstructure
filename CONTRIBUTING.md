# Contributing to Todo API

Thank you for your interest in contributing to this project! This guide will help you get started.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Adding Features](#adding-features)
- [Testing Guidelines](#testing-guidelines)

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn and grow
- Follow the coding standards
- Test your changes thoroughly

## Getting Started

### 1. Fork and Clone

```bash
# Fork the repository on GitHub
# Clone your fork
git clone https://github.com/YOUR_USERNAME/todo.git
cd todo

# Add upstream remote
git remote add upstream https://github.com/ORIGINAL_OWNER/todo.git
```

### 2. Set Up Development Environment

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your database credentials
# Run Prisma migrations
npx prisma generate
npx prisma db push

# Start development server
npm run dev
```

### 3. Create a Branch

```bash
# Update your main branch
git checkout main
git pull upstream main

# Create feature branch
git checkout -b feature/your-feature-name
# or
git checkout -b fix/bug-description
```

## Development Workflow

### Branch Naming Conventions

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation changes
- `refactor/description` - Code refactoring
- `test/description` - Test additions/changes
- `chore/description` - Maintenance tasks

### Before You Code

1. **Check for existing issues** - Avoid duplicate work
2. **Create an issue** - Discuss your approach
3. **Wait for approval** - Especially for large changes
4. **Update your branch** - Keep it synced with main

### While Coding

1. **Write clean code** - Follow our style guide
2. **Add comments** - Explain complex logic
3. **Test thoroughly** - Manual and automated tests
4. **Keep commits atomic** - One logical change per commit
5. **Run linter frequently** - `npm run lint`

### After Coding

1. **Run all checks** - See checklist below
2. **Update documentation** - As needed
3. **Commit with good messages** - Follow commit guidelines
4. **Push to your fork**
5. **Create Pull Request**

## Coding Standards

### JavaScript Style

We use ESLint and Prettier for code formatting. The pre-commit hook will automatically format your code.

**Key Rules:**

- Use `const` and `let`, never `var`
- Use double quotes for strings
- 2 space indentation
- Semicolons required
- Async/await over callbacks
- ES6+ features encouraged

**Example:**

```javascript
// Good
const getUserById = async (id) => {
  try {
    const user = await userDao.findById(id);
    return user;
  } catch (error) {
    throw error;
  }
};

// Bad
var getUserById = function (id, callback) {
  userDao.findById(id, function (err, user) {
    if (err) callback(err);
    else callback(null, user);
  });
};
```

### File Organization

```javascript
// 1. External imports
import express from "express";
import { validationResult } from "express-validator";

// 2. Internal imports
import { userDao } from "../dao/user.dao.js";
import { createUserLimiter } from "../middleware/rateLimiter.js";

// 3. Constants
const DEFAULT_PAGE_SIZE = 20;

// 4. Main code
export const createUser = async (req, res) => {
  // Implementation
};
```

### Naming Conventions

- **Files:** `camelCase.js` (e.g., `user.controller.js`)
- **Classes:** `PascalCase` (e.g., `UserService`)
- **Functions:** `camelCase` (e.g., `getUserById`)
- **Constants:** `UPPER_SNAKE_CASE` (e.g., `MAX_RETRY_COUNT`)
- **Variables:** `camelCase` (e.g., `userData`)

### Error Handling

Always use try-catch and return consistent error responses:

```javascript
export const createUser = async (req, res) => {
  try {
    // Validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: req.t("validation.invalid_input"),
        errors: errors.array(),
      });
    }

    // Business logic
    const user = await userDao.create(req.body);

    // Success response
    return res.status(201).json({
      success: true,
      message: req.t("user.created_success"),
      data: user,
    });
  } catch (error) {
    console.error("Error creating user:", error);
    return res.status(500).json({
      success: false,
      message: req.t("error.internal_server"),
    });
  }
};
```

### Internationalization

All user-facing messages MUST use i18n:

```javascript
// Good
return res.status(200).json({
  success: true,
  message: req.t("user.fetched_success"),
});

// Bad
return res.status(200).json({
  success: true,
  message: "User fetched successfully",
});
```

When adding new messages:

1. Add to all language files (en, gu, hi)
2. Use descriptive keys: `category.action_status`
3. Keep consistent across languages

## Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, no logic change)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples

```bash
# Simple commit
feat(user): add email verification endpoint

# With body
fix(rate-limit): correct rate limit window calculation

The rate limiter was using minutes instead of milliseconds,
causing incorrect rate limit windows.

Closes #123
```

### Commit Best Practices

- Write in present tense: "add feature" not "added feature"
- Keep subject line under 72 characters
- Reference issues: "Closes #123" or "Fixes #456"
- Explain _what_ and _why_, not _how_

## Pull Request Process

### Pre-PR Checklist

Before creating a pull request, ensure:

```bash
# ✅ Code is formatted
npm run format

# ✅ No lint errors
npm run lint

# ✅ Prisma client is generated
npx prisma generate

# ✅ All changes are committed
git status

# ✅ Branch is up to date
git pull upstream main
git merge main
```

### Creating the PR

1. **Push to your fork:**

   ```bash
   git push origin feature/your-feature-name
   ```

2. **Create PR on GitHub:**
   - Use a descriptive title
   - Fill out the PR template
   - Link related issues
   - Add screenshots (if UI changes)
   - Request reviewers

3. **PR Title Format:**
   ```
   feat: Add user email verification
   fix: Correct rate limiting calculation
   docs: Update API documentation
   ```

### PR Description Template

```markdown
## Description

Brief description of changes

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Issue

Closes #123

## Changes Made

- Added email verification endpoint
- Updated user schema
- Added validation rules

## Testing

- [ ] Tested locally
- [ ] Added/updated tests
- [ ] Checked i18n messages

## Screenshots (if applicable)

[Add screenshots here]

## Checklist

- [ ] Code follows style guidelines
- [ ] Self-reviewed the code
- [ ] Commented complex code
- [ ] Updated documentation
- [ ] No new warnings
- [ ] Added tests (if applicable)
- [ ] All tests pass
```

### Code Review Process

1. **Automated Checks:** CI/CD pipeline runs automatically
2. **Reviewer Assignment:** Maintainer will review
3. **Address Feedback:** Make requested changes
4. **Re-request Review:** After addressing feedback
5. **Approval:** Once approved, maintainer will merge

### After PR is Merged

```bash
# Update your local repository
git checkout main
git pull upstream main

# Delete feature branch
git branch -d feature/your-feature-name
git push origin --delete feature/your-feature-name
```

## Adding Features

### New API Endpoint

When adding a new endpoint, follow this structure:

1. **Create DAO function** (`dao/feature.dao.js`)

   ```javascript
   export const featureDao = {
     create: async (data) => {
       return await prisma.feature.create({ data });
     },
   };
   ```

2. **Create Controller** (`controller/feature.controller.js`)

   ```javascript
   export const createFeature = async (req, res) => {
     // Implementation with i18n
   };
   ```

3. **Create Validator** (`validator/feature.validator.js`)

   ```javascript
   export const createFeatureValidator = [
     body("name")
       .notEmpty()
       .withMessage((value, { req }) => req.t("validation.name_required")),
   ];
   ```

4. **Create Routes** (`router/feature.route.js`)

   ```javascript
   import express from "express";
   import { createFeature } from "../controller/feature.controller.js";
   import { createFeatureValidator } from "../validator/feature.validator.js";

   const router = express.Router();

   /**
    * @swagger
    * /api/features:
    *   post:
    *     summary: Create a new feature
    *     tags: [Features]
    *     ...
    */
   router.post("/", createFeatureValidator, createFeature);

   export default router;
   ```

5. **Update Prisma Schema** (`prisma/schema.prisma`)

   ```prisma
   model Feature {
     id        Int      @id @default(autoincrement())
     name      String
     createdAt DateTime @default(now())
   }
   ```

6. **Add i18n Messages** (all language files)

   ```json
   {
     "feature.created_success": "Feature created successfully"
   }
   ```

7. **Update server.js** to register routes

### Database Schema Changes

1. **Update `schema.prisma`**
2. **Generate migration:**
   ```bash
   npx prisma migrate dev --name add_feature_table
   ```
3. **Test migration locally**
4. **Include migration files in PR**

## Testing Guidelines

### Manual Testing

1. **Test all endpoints** with different inputs
2. **Test validation** with invalid data
3. **Test error cases** (network errors, DB errors)
4. **Test i18n** with all supported languages
5. **Test rate limiting** by making multiple requests

### Using Swagger UI

1. Start server: `npm run dev`
2. Open http://localhost:3000/api-docs
3. Test each endpoint interactively
4. Verify responses match documentation

### Testing Checklist

- [ ] Happy path works correctly
- [ ] Validation catches invalid input
- [ ] Error messages are in all languages
- [ ] Rate limiting works as expected
- [ ] Database constraints are enforced
- [ ] No console errors or warnings

## Questions?

- **General Questions:** Open a discussion on GitHub
- **Bug Reports:** Create an issue with reproduction steps
- **Feature Requests:** Create an issue with use case
- **Security Issues:** Email maintainers directly

## Thank You!

Your contributions make this project better. We appreciate your time and effort!

---

**Happy Coding! 🚀**
