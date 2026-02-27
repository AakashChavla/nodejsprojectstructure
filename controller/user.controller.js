import userDAO from "../dao/user.dao.js";
import {
  createdResponse,
  successResponse,
  listResponse,
  notFoundResponse,
  conflictResponse,
  internalErrorResponse,
} from "../utils/response.js";
import {
  getPagination,
  getPrismaPagination,
  parsePaginationInput,
} from "../utils/pagination.js";

export class UserController {
  async createUser(req, res) {
    const { name, email, password, isEmailVerified } = req.body;

    // Check if user already exists
    const existingUser = await userDAO.findUserByEmail(email);
    if (existingUser) {
      return conflictResponse(res, req.t("user.error.alreadyExists"));
    }

    // Create user
    const user = await userDAO.createUser({
      name,
      email,
      password, // Note: In production, hash the password before storing
      isEmailVerified,
    });

    return createdResponse(res, req.t("user.success.created"), user);
  }

  async getUserById(req, res) {
    const { id } = req.params;

    const user = await userDAO.findUserById(id);

    if (!user) {
      return notFoundResponse(res, req.t("user.error.notFound"));
    }

    return successResponse(res, { data: user });
  }

  async getAllUsers(req, res) {
    // Get pagination parameters with sorting and search
    const paginationParams = getPrismaPagination(req.query, {
      allowedSortFields: ["id", "name", "email", "createdAt", "updatedAt"],
    });

    // Extract search term
    const { search } = parsePaginationInput(req.query);

    // Get total count for pagination metadata
    const totalUsers = await userDAO.countUsers(search);

    // Get paginated users
    const users = await userDAO.getAllUsers(paginationParams, search);

    // Generate pagination metadata
    const { meta } = getPagination(req.query, totalUsers, users.length);

    return listResponse(res, {
      data: users,
      pagination: meta,
    });
  }

  async updateUser(req, res) {
    const { id } = req.params;
    const updateData = req.body;

    // Check if user exists
    const existingUser = await userDAO.findUserById(id);
    if (!existingUser) {
      return notFoundResponse(res, req.t("user.error.notFound"));
    }

    // Update user
    const updatedUser = await userDAO.updateUser(id, updateData);

    return successResponse(res, {
      message: req.t("user.success.updated"),
      data: updatedUser,
    });
  }

  async deleteUser(req, res) {
    const { id } = req.params;

    // Check if user exists
    const existingUser = await userDAO.findUserById(id);
    if (!existingUser) {
      return notFoundResponse(res, req.t("user.error.notFound"));
    }

    // Soft delete user
    await userDAO.deleteUser(id);

    return successResponse(res, {
      message: req.t("user.success.deleted"),
    });
  }
}

export default new UserController();
