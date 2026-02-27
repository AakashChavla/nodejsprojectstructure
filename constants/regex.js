// Regular Expression Constants

export const REGEX = {
  // User validation patterns
  NAME: /^[a-zA-Z\s]+$/,
  NAME_WITH_SPECIAL: /^[a-zA-Z\s'-]+$/,

  // Email patterns
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,

  // Password patterns
  PASSWORD: {
    // At least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
    STRONG: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,

    // At least 8 chars, 1 uppercase, 1 lowercase, 1 number
    MEDIUM: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]+$/,

    // At least 6 chars
    WEAK: /^.{6,}$/,
  },

  // Phone number patterns
  PHONE: {
    INTERNATIONAL: /^\+?[1-9]\d{1,14}$/,
    US: /^(\+1)?[-.\s]?\(?[2-9]\d{2}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/,
    INDIA: /^(\+91)?[6-9]\d{9}$/,
  },

  // URL patterns
  URL: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,

  // Alphanumeric patterns
  ALPHANUMERIC: /^[a-zA-Z0-9]+$/,
  ALPHANUMERIC_WITH_SPACES: /^[a-zA-Z0-9\s]+$/,
  ALPHANUMERIC_WITH_DASH_UNDERSCORE: /^[a-zA-Z0-9_-]+$/,

  // MongoDB Object ID
  MONGODB_OBJECTID: /^[a-f\d]{24}$/i,

  // UUID patterns
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,

  // Date patterns
  DATE: {
    ISO8601: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/,
    YYYY_MM_DD: /^\d{4}-\d{2}-\d{2}$/,
    DD_MM_YYYY: /^\d{2}\/\d{2}\/\d{4}$/,
  },

  // Numeric patterns
  INTEGER: /^-?\d+$/,
  POSITIVE_INTEGER: /^\d+$/,
  DECIMAL: /^-?\d+(\.\d+)?$/,
  POSITIVE_DECIMAL: /^\d+(\.\d+)?$/,

  // Code patterns
  ZIP_CODE: {
    US: /^\d{5}(-\d{4})?$/,
    INDIA: /^[1-9][0-9]{5}$/,
  },

  // Special patterns
  NO_SPECIAL_CHARS: /^[a-zA-Z0-9\s]+$/,
  SLUG: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  USERNAME: /^[a-zA-Z0-9_-]{3,20}$/,

  // File patterns
  IMAGE_EXTENSION: /\.(jpg|jpeg|png|gif|bmp|svg|webp)$/i,
  DOCUMENT_EXTENSION: /\.(pdf|doc|docx|txt|xls|xlsx)$/i,

  // IP Address
  IPV4: /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/,
  IPV6: /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2})$/,

  // HTML/XSS
  HTML_TAGS: /<[^>]*>/g,
  SCRIPT_TAGS: /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
};

// Validation helper functions
export const validatePattern = (value, pattern) => {
  return pattern.test(value);
};

export const sanitizeInput = (value) => {
  return value.replace(REGEX.HTML_TAGS, "");
};

export default REGEX;
