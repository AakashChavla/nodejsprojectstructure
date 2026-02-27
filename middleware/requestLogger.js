import { v4 as uuidv4 } from "uuid";

/**
 * Request Logger Middleware - Adds UUID request IDs and logs request details
 */
export const requestLogger = (req, res, next) => {
  // Generate unique request ID
  req.requestId = uuidv4();

  // Start time for duration tracking
  const startTime = Date.now();

  // Log incoming request
  const logEntry = {
    requestId: req.requestId,
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.url,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get("user-agent") || "unknown",
  };

  console.log(JSON.stringify({ type: "request", ...logEntry }));

  // Override res.json to log response
  const originalJson = res.json.bind(res);
  res.json = function (data) {
    const duration = Date.now() - startTime;

    const responseLog = {
      requestId: req.requestId,
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
    };

    console.log(JSON.stringify({ type: "response", ...responseLog }));

    return originalJson(data);
  };

  next();
};

export default requestLogger;
