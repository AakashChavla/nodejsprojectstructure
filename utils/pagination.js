// Pagination Utilities

// Default pagination configuration
export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 10,
  MAX_LIMIT: 100,
  MIN_LIMIT: 1,
  SORT_ORDER: "DESC",
};

// Valid sort orders
export const SORT_ORDERS = ["ASC", "DESC", "asc", "desc"];

// Parse and validate pagination input from request query
export const parsePaginationInput = (query = {}, options = {}) => {
  const {
    defaultPage = PAGINATION_DEFAULTS.PAGE,
    defaultLimit = PAGINATION_DEFAULTS.LIMIT,
    maxLimit = PAGINATION_DEFAULTS.MAX_LIMIT,
    minLimit = PAGINATION_DEFAULTS.MIN_LIMIT,
    defaultSortOrder = PAGINATION_DEFAULTS.SORT_ORDER,
    allowedSortFields = [],
  } = options;

  // Parse page number
  let page = parseInt(query.page, 10);
  if (isNaN(page) || page < 1) {
    page = defaultPage;
  }

  // Parse limit
  let limit = parseInt(query.limit, 10);
  if (isNaN(limit) || limit < minLimit) {
    limit = defaultLimit;
  }
  if (limit > maxLimit) {
    limit = maxLimit;
  }

  // Parse sort order
  let sortOrder = query.sortOrder || defaultSortOrder;
  if (!SORT_ORDERS.includes(sortOrder)) {
    sortOrder = defaultSortOrder;
  }
  // Normalize to uppercase
  sortOrder = sortOrder.toUpperCase();

  // Parse sort by field
  let sortBy = query.sortBy || null;
  if (sortBy && allowedSortFields.length > 0) {
    if (!allowedSortFields.includes(sortBy)) {
      sortBy = allowedSortFields[0] || null;
    }
  }

  // Parse search
  const search = query.search ? String(query.search).trim() : null;

  // Calculate offset (skip)
  const offset = (page - 1) * limit;

  return {
    page,
    limit,
    offset,
    sortBy,
    sortOrder,
    search,
  };
};

// Generate pagination metadata
export const generatePaginationMeta = (options = {}) => {
  const {
    page,
    limit,
    totalItems,
    totalPages,
    itemsOnCurrentPage = 0,
  } = options;

  return {
    page,
    limit,
    totalItems,
    totalPages,
    itemsOnCurrentPage,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
    // Legacy support
    currentPage: page,
    itemsPerPage: limit,
    hasPrevPage: page > 1,
    nextPage: page < totalPages ? page + 1 : null,
    prevPage: page > 1 ? page - 1 : null,
  };
};

// Calculate total pages
export const calculateTotalPages = (totalItems, limit) => {
  return Math.ceil(totalItems / limit);
};

// Complete pagination helper
export const getPagination = (
  query = {},
  totalItems = 0,
  itemsOnCurrentPage = 0,
  options = {},
) => {
  const { page, limit, offset, sortBy, sortOrder, search } =
    parsePaginationInput(query, options);
  const totalPages = calculateTotalPages(totalItems, limit);
  const meta = generatePaginationMeta({
    page,
    limit,
    totalItems,
    totalPages,
    itemsOnCurrentPage,
  });

  return {
    input: { page, limit, offset, sortBy, sortOrder, search },
    meta,
  };
};

// Get pagination for Prisma queries
export const getPrismaPagination = (query = {}, options = {}) => {
  const { offset, limit, sortBy, sortOrder } = parsePaginationInput(
    query,
    options,
  );

  const result = {
    skip: offset,
    take: limit,
  };

  // Add orderBy if sortBy is specified
  if (sortBy) {
    result.orderBy = {
      [sortBy]: sortOrder.toLowerCase(),
    };
  }

  return result;
};

// Validate pagination parameters
export const validatePagination = (page, limit) => {
  const errors = [];

  if (!Number.isInteger(page) || page < 1) {
    errors.push({
      field: "page",
      message: "Page must be a positive integer",
    });
  }

  if (!Number.isInteger(limit) || limit < PAGINATION_DEFAULTS.MIN_LIMIT) {
    errors.push({
      field: "limit",
      message: `Limit must be at least ${PAGINATION_DEFAULTS.MIN_LIMIT}`,
    });
  }

  if (limit > PAGINATION_DEFAULTS.MAX_LIMIT) {
    errors.push({
      field: "limit",
      message: `Limit cannot exceed ${PAGINATION_DEFAULTS.MAX_LIMIT}`,
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Create pagination links for API responses
export const createPaginationLinks = (options = {}) => {
  const { baseUrl, page, limit, totalPages } = options;

  const links = {
    self: `${baseUrl}?page=${page}&limit=${limit}`,
    first: `${baseUrl}?page=1&limit=${limit}`,
    last: `${baseUrl}?page=${totalPages}&limit=${limit}`,
  };

  if (page > 1) {
    links.prev = `${baseUrl}?page=${page - 1}&limit=${limit}`;
  }

  if (page < totalPages) {
    links.next = `${baseUrl}?page=${page + 1}&limit=${limit}`;
  }

  return links;
};

export default {
  PAGINATION_DEFAULTS,
  parsePaginationInput,
  generatePaginationMeta,
  calculateTotalPages,
  getPagination,
  getPrismaPagination,
  validatePagination,
  createPaginationLinks,
};
