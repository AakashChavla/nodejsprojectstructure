import rateLimit from "express-rate-limit";

// General API rate limiter
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: req.t("error.rateLimit.tooManyRequests"),
    });
  },
});

// Strict rate limiter for auth endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: req.t("error.rateLimit.tooManyAuthAttempts"),
    });
  },
});

// Create user rate limiter
export const createUserLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: req.t("error.rateLimit.tooManyRegistrations"),
    });
  },
});

export default {
  apiLimiter,
  authLimiter,
  createUserLimiter,
};
