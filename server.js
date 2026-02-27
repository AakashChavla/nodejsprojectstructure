import express from "express";
import * as dotenv from "dotenv";
import { connectDB } from "./config/database.js";
import prisma from "./config/database.js";
import userRouter from "./router/user.route.js";
import i18n from "./config/i18n.config.js";
import { apiLimiter } from "./middleware/rateLimiter.js";
import { requestLogger } from "./middleware/requestLogger.js";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger.config.js";
import {
  notFoundResponse,
  conflictResponse,
  internalErrorResponse,
} from "./utils/response.js";
import { Prisma } from "@prisma/client";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Security Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true,
  }),
);

// HTTP Request Logger (Morgan)
const morganFormat =
  process.env.NODE_ENV === "production" ? "combined" : "dev";
app.use(morgan(morganFormat));

// Request Logger Middleware (adds UUID and structured logging)
app.use(requestLogger);

// i18n Middleware
app.use(i18n.init);

// Swagger Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Swagger JSON endpoint
app.get("/api-docs.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpec);
});

// Global Rate Limiter
app.use("/api", apiLimiter);

// Routes
app.use("/api/users", userRouter);

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     tags: [Health]
 *     parameters:
 *       - $ref: '#/components/parameters/langQuery'
 *     responses:
 *       200:
 *         description: Server is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: OK
 *                 message:
 *                   type: string
 *                   example: Server is running
 *                 language:
 *                   type: string
 *                   example: en
 */
app.get("/health", async (req, res) => {
  try {
    // Test database connection
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: "OK",
      message: req.t("server.health.healthy"),
      database: "connected",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || "1.0.0",
      language: req.getLocale(),
    });
  } catch (error) {
    res.status(503).json({
      status: "ERROR",
      message: req.t("server.health.unhealthy"),
      database: "disconnected",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      error: error.message,
      language: req.getLocale(),
    });
  }
});

// 404 Handler - Must be after all routes
app.use((req, res) => {
  return notFoundResponse(res, req.t("error.general.routeNotFound"));
});

// Global Error Handler - Must be last
app.use((err, req, res, next) => {
  // Log error
  console.error(req.t("error.general.unexpected"), err);

  // Handle Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // P2002: Unique constraint violation
    if (err.code === "P2002") {
      return conflictResponse(res, req.t("error.database.uniqueConstraint"));
    }
    // P2025: Record not found
    if (err.code === "P2025") {
      return notFoundResponse(res, req.t("error.database.recordNotFound"));
    }
  }

  // Handle validation errors
  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  // Default to 500 internal server error
  return internalErrorResponse(res, req.t("error.general.internalServer"), err.message);
});

async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(i18n.__("server.startup.running", { port: PORT }));
    console.log(i18n.__("server.startup.swaggerDocs", { port: PORT }));
  });
}

startServer().catch((err) => {
  console.error(i18n.__("server.database.connectionFailed"), err);
  process.exit(1);
});
