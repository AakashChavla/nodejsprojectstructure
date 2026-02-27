import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Todo API Documentation",
      version: "1.0.0",
      description:
        "A comprehensive Todo application API with user management, i18n support, and rate limiting",
      contact: {
        name: "API Support",
        email: "support@todoapi.com",
      },
      license: {
        name: "ISC",
        url: "https://opensource.org/licenses/ISC",
      },
    },
    servers: [
      {
        url: "http://localhost:3001",
        description: "Development server",
      },
      {
        url: "https://api.todoapp.com",
        description: "Production server",
      },
    ],
    tags: [
      {
        name: "Health",
        description: "Health check endpoints",
      },
      {
        name: "Users",
        description: "User management endpoints",
      },
    ],
    components: {
      schemas: {
        User: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            id: {
              type: "string",
              description: "Auto-generated user ID",
              example: "abc123xyz",
            },
            name: {
              type: "string",
              minLength: 2,
              maxLength: 100,
              description: "User's full name",
              example: "John Doe",
            },
            email: {
              type: "string",
              format: "email",
              description: "User's email address",
              example: "john@example.com",
            },
            password: {
              type: "string",
              minLength: 8,
              format: "password",
              description:
                "User password (min 8 chars, must include uppercase, lowercase, number, and special character)",
              example: "SecurePass123!",
            },
            isEmailVerified: {
              type: "string",
              enum: ["true", "false"],
              description: "Email verification status",
              example: "false",
            },
            createdAt: {
              type: "string",
              format: "date-time",
              description: "User creation timestamp",
            },
            updateAt: {
              type: "string",
              format: "date-time",
              description: "Last update timestamp",
            },
          },
        },
        UserResponse: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: true,
            },
            message: {
              type: "string",
              example: "User created successfully",
            },
            data: {
              $ref: "#/components/schemas/User",
            },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            message: {
              type: "string",
              example: "Error message",
            },
            error: {
              type: "string",
              example: "Detailed error description",
            },
          },
        },
        ValidationError: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            message: {
              type: "string",
              example: "Validation failed",
            },
            errors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  field: {
                    type: "string",
                    example: "email",
                  },
                  message: {
                    type: "string",
                    example: "Please provide a valid email address",
                  },
                },
              },
            },
          },
        },
      },
      parameters: {
        langQuery: {
          name: "lang",
          in: "query",
          description: "Language preference (en, gu, hi)",
          required: false,
          schema: {
            type: "string",
            enum: ["en", "gu", "hi"],
            default: "en",
          },
        },
        userId: {
          name: "id",
          in: "path",
          description: "User ID",
          required: true,
          schema: {
            type: "string",
          },
        },
      },
      responses: {
        RateLimitExceeded: {
          description: "Too many requests",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  success: {
                    type: "boolean",
                    example: false,
                  },
                  message: {
                    type: "string",
                    example:
                      "Too many requests from this IP, please try again later.",
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  apis: ["./router/*.js", "./controller/*.js"],
};

export const swaggerSpec = swaggerJsdoc(options);
