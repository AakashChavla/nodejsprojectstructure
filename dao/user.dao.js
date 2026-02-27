import prisma from "../config/database.js";

export class UserDAO {
  async createUser(userData) {
    return await prisma.user.create({
      data: {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        isEmailVerified: userData.isEmailVerified ?? false,
      },
      select: {
        id: true,
        name: true,
        email: true,
        isEmailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findUserByEmail(email) {
    return await prisma.user.findFirst({
      where: { email, deletedAt: null },
    });
  }

  async findUserById(id) {
    return await prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
  }

  async getAllUsers(pagination = {}, search = null) {
    const where = { deletedAt: null };

    // Add search functionality
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    return await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        isEmailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
      skip: pagination.skip,
      take: pagination.take,
      orderBy: pagination.orderBy || { createdAt: "desc" },
    });
  }

  async countUsers(search = null) {
    const where = { deletedAt: null };

    // Add search functionality
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    return await prisma.user.count({ where });
  }

  async updateUser(id, userData) {
    return await prisma.user.update({
      where: { id },
      data: userData,
      select: {
        id: true,
        name: true,
        email: true,
        isEmailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async deleteUser(id) {
    return await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}

export default new UserDAO();
