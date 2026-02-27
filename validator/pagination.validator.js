import { query } from "express-validator";
import { PAGINATION_DEFAULTS, SORT_ORDERS } from "../utils/pagination.js";

// Pagination Query Validator

// Validate pagination query parameters
export const validatePaginationQuery = (allowedSortFields = []) => {
  return [
    // Page validation
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage((value, { req }) =>
        req.t
          ? req.t("validation.pagination.pageInteger")
          : "Page must be an integer number at least 1",
      )
      .toInt(),

    // Limit validation
    query("limit")
      .optional()
      .isInt({
        min: PAGINATION_DEFAULTS.MIN_LIMIT,
        max: PAGINATION_DEFAULTS.MAX_LIMIT,
      })
      .withMessage((value, { req }) =>
        req.t
          ? req.t("validation.pagination.limitRange")
          : `Limit must be between ${PAGINATION_DEFAULTS.MIN_LIMIT} and ${PAGINATION_DEFAULTS.MAX_LIMIT}`,
      )
      .toInt(),

    // Sort by field validation
    query("sortBy")
      .optional()
      .isString()
      .withMessage((value, { req }) =>
        req.t
          ? req.t("validation.pagination.sortByString")
          : "sortBy must be a valid string field name",
      )
      .custom((value, { req }) => {
        if (
          allowedSortFields.length > 0 &&
          !allowedSortFields.includes(value)
        ) {
          throw new Error(
            req.t
              ? req.t("validation.pagination.sortByInvalid")
              : `sortBy must be one of: ${allowedSortFields.join(", ")}`,
          );
        }
        return true;
      }),

    // Sort order validation
    query("sortOrder")
      .optional()
      .isString()
      .withMessage((value, { req }) =>
        req.t
          ? req.t("validation.pagination.sortOrderString")
          : "sortOrder must be a string",
      )
      .isIn(SORT_ORDERS)
      .withMessage((value, { req }) =>
        req.t
          ? req.t("validation.pagination.sortOrderInvalid")
          : "sortOrder must be either ASC or DESC",
      )
      .toUpperCase(),

    // Search validation
    query("search")
      .optional()
      .isString()
      .withMessage((value, { req }) =>
        req.t
          ? req.t("validation.pagination.searchString")
          : "Search must be a string value",
      )
      .trim()
      .isLength({ min: 1, max: 255 })
      .withMessage((value, { req }) =>
        req.t
          ? req.t("validation.pagination.searchLength")
          : "Search must be between 1 and 255 characters",
      ),
  ];
};

// Basic pagination validator (without sort/search)
export const validateBasicPagination = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage((value, { req }) =>
      req.t
        ? req.t("validation.pagination.pageInteger")
        : "Page must be an integer number at least 1",
    )
    .toInt(),

  query("limit")
    .optional()
    .isInt({
      min: PAGINATION_DEFAULTS.MIN_LIMIT,
      max: PAGINATION_DEFAULTS.MAX_LIMIT,
    })
    .withMessage((value, { req }) =>
      req.t
        ? req.t("validation.pagination.limitRange")
        : `Limit must be between ${PAGINATION_DEFAULTS.MIN_LIMIT} and ${PAGINATION_DEFAULTS.MAX_LIMIT}`,
    )
    .toInt(),
];

// Full pagination validator with sorting and search for user endpoints
export const validateUserPagination = validatePaginationQuery([
  "id",
  "name",
  "email",
  "createdAt",
  "updatedAt",
]);

export default {
  validatePaginationQuery,
  validateBasicPagination,
  validateUserPagination,
};
