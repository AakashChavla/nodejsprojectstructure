// Standardized API Response Utilities

// Success response with data
export const successResponse = (res, options = {}) => {
  const { statusCode = 200, message = "", data = null, meta = null } = options;

  const response = {
    success: true,
  };

  if (message) {
    response.message = message;
  }

  if (meta) {
    response.meta = meta;
  }

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

// Success response for resource creation
export const createdResponse = (res, message, data = null) => {
  return successResponse(res, {
    statusCode: 201,
    message,
    data,
  });
};

// Success response for list/collection
export const listResponse = (res, options = {}) => {
  const { message = "", data = [], pagination = null } = options;

  const response = {
    success: true,
  };

  if (message) {
    response.message = message;
  }

  response.count = data.length;
  response.data = data;

  if (pagination) {
    response.pagination = pagination;
  }

  return res.status(200).json(response);
};

// Error response
export const errorResponse = (res, options = {}) => {
  const {
    statusCode = 500,
    message = "Internal server error",
    errors = null,
    error = null,
  } = options;

  const response = {
    success: false,
    message,
  };

  // Add request ID if available
  if (res.req?.requestId) {
    response.requestId = res.req.requestId;
  }

  if (errors) {
    response.errors = errors;
  }

  if (error && process.env.NODE_ENV === "development") {
    response.error = error;
  }

  return res.status(statusCode).json(response);
};

// Not found response (404)
export const notFoundResponse = (res, message = "Resource not found") => {
  return errorResponse(res, {
    statusCode: 404,
    message,
  });
};

// Validation error response (400)
export const validationErrorResponse = (res, message, errors = []) => {
  return errorResponse(res, {
    statusCode: 400,
    message,
    errors,
  });
};

// Conflict error response (409)
export const conflictResponse = (res, message = "Resource already exists") => {
  return errorResponse(res, {
    statusCode: 409,
    message,
  });
};

// Unauthorized response (401)
export const unauthorizedResponse = (res, message = "Unauthorized") => {
  return errorResponse(res, {
    statusCode: 401,
    message,
  });
};

// Forbidden response (403)
export const forbiddenResponse = (res, message = "Forbidden") => {
  return errorResponse(res, {
    statusCode: 403,
    message,
  });
};

// Internal server error response (500)
export const internalErrorResponse = (res, message, error = null) => {
  return errorResponse(res, {
    statusCode: 500,
    message,
    error,
  });
};

// Rate limit error response (429)
export const rateLimitResponse = (res, message = "Too many requests") => {
  return errorResponse(res, {
    statusCode: 429,
    message,
  });
};

export default {
  successResponse,
  createdResponse,
  listResponse,
  errorResponse,
  notFoundResponse,
  validationErrorResponse,
  conflictResponse,
  unauthorizedResponse,
  forbiddenResponse,
  internalErrorResponse,
  rateLimitResponse,
};
