import { body, param, validationResult } from "express-validator";
import { REGEX } from "../constants/regex.js";

// Middleware to handle validation results
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: req.t("validation.common.validationFailed"),
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

// Validation rules for creating a user
export const validateCreateUser = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage((value, { req }) => req.t("validation.user.nameRequired"))
    .isLength({ min: 2, max: 100 })
    .withMessage((value, { req }) => req.t("validation.user.nameLength"))
    .matches(REGEX.NAME)
    .withMessage((value, { req }) => req.t("validation.user.nameFormat")),

  body("email")
    .trim()
    .notEmpty()
    .withMessage((value, { req }) => req.t("validation.user.emailRequired"))
    .isEmail()
    .withMessage((value, { req }) => req.t("validation.user.emailInvalid"))
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage((value, { req }) => req.t("validation.user.emailLength")),

  body("password")
    .notEmpty()
    .withMessage((value, { req }) => req.t("validation.user.passwordRequired"))
    .isLength({ min: 8 })
    .withMessage((value, { req }) => req.t("validation.user.passwordLength"))
    .matches(REGEX.PASSWORD.STRONG)
    .withMessage((value, { req }) => req.t("validation.user.passwordFormat")),

  body("isEmailVerified")
    .optional()
    .isBoolean()
    .withMessage((value, { req }) =>
      req.t("validation.user.isEmailVerifiedFormat"),
    )
    .toBoolean(),

  handleValidationErrors,
];

// Validation rules for updating a user
export const validateUpdateUser = [
  param("id")
    .notEmpty()
    .withMessage((value, { req }) => req.t("validation.user.userIdRequired"))
    .isString()
    .withMessage((value, { req }) => req.t("validation.user.userIdInvalid")),

  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage((value, { req }) => req.t("validation.user.nameLength"))
    .matches(REGEX.NAME)
    .withMessage((value, { req }) => req.t("validation.user.nameFormat")),

  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage((value, { req }) => req.t("validation.user.emailInvalid"))
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage((value, { req }) => req.t("validation.user.emailLength")),

  body("password")
    .optional()
    .isLength({ min: 8 })
    .withMessage((value, { req }) => req.t("validation.user.passwordLength"))
    .matches(REGEX.PASSWORD.STRONG)
    .withMessage((value, { req }) => req.t("validation.user.passwordFormat")),

  body("isEmailVerified")
    .optional()
    .isBoolean()
    .withMessage((value, { req }) =>
      req.t("validation.user.isEmailVerifiedFormat"),
    )
    .toBoolean(),

  handleValidationErrors,
];

// Validation rules for getting a user by ID
export const validateUserId = [
  param("id")
    .notEmpty()
    .withMessage((value, { req }) => req.t("validation.user.userIdRequired"))
    .isString()
    .withMessage((value, { req }) => req.t("validation.user.userIdInvalid")),

  handleValidationErrors,
];

export default {
  validateCreateUser,
  validateUpdateUser,
  validateUserId,
  handleValidationErrors,
};
