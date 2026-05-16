import {
    hashPassword,
    comparePassword,
    generateToken,
    generateRefreshToken,
    verifyRefreshToken,
    generatePasswordResetToken,
    sanitizeUser,
    serializeBigInt,
  } from "../utils/auth.utils.js";
  import { ApiError, asyncFunctionHandler } from "../middlewares/errorHandler.js";
  import prisma from "../configs/prisma.js";
  
  
  export const adminService = {
    // Register a new user
    register: asyncFunctionHandler(async ({ email, password, firstName, lastName, role_id }) => {
      const existingUser = await prisma.admin.findUnique({ where: { email } });
      if (existingUser) {
        throw ApiError("Email already in use", 400, {}, "validationError");
      }
  
      const hashedPassword = await hashPassword(password);
      const newAdmin = await prisma.admin.create({
        data: {
          email,
          password: hashedPassword,
          first_name: firstName,
          last_name: lastName,
          role_id,
        },
      });
      const admin = serializeBigInt(newAdmin);
  
      // Generate tokens
      const token = generateToken({ id: admin.id, email: admin.email, is_active: admin.is_active });
      const refreshToken = generateRefreshToken({
        id: admin.id,
        email: admin.email,
        is_active: admin.is_active,
      });
  
      // Save refresh token
      await prisma.admin.update({
        where: { id: admin.id },
        data: { refresh_tokens: [refreshToken] },
      });
  
      return {
        admin: sanitizeUser(admin),
        token,
        refreshToken,
      };
    }),
  
    // LOGIN
    login: asyncFunctionHandler(async ({ email, password }) => {
      const newAdmin = await prisma.admin.findUnique({ where: { email } });
      if (!newAdmin) {
        throw ApiError("Invalid credentials", 401, {}, "invalidCredentials");
      }
  
      const admin = serializeBigInt(newAdmin);
  
      const isPasswordValid = await comparePassword(password, admin.password);
      if (!isPasswordValid) {
        throw ApiError("Invalid credentials", 401, {}, "invalidCredentials");
      }
  
      // Generate tokens
      const token = generateToken({ id: admin.id, email: admin.email, is_active: admin.is_active });
      const refreshToken = generateRefreshToken({
        id: admin.id,
        email: admin.email,
        is_active: admin.is_active,
      });
  
      // Save refresh token
      await prisma.admin.update({
        where: { id: admin.id },
        data: {
          refresh_tokens: {
            push: refreshToken,
          },
        },
      });
  
      return {
        admin: sanitizeUser(admin),
        token,
        refreshToken,
      };
    }),
  
    // LOGOUT
    logout: asyncFunctionHandler(async (id) => {
      await prisma.admin.update({
        where: { id: id },
        data: { refresh_tokens: [] },
      });
      return { message: "Logged out successfully" };
    }),
  
    // REFRESH TOKEN
    refreshToken: asyncFunctionHandler(async (token) => {
        const payload = verifyRefreshToken(token);
        const nonSerAdmin = await prisma.admin.findUnique({ where: { id: payload.id } });
  
        const admin = serializeBigInt(nonSerAdmin);
  
        if (!admin || !admin.refresh_tokens.includes(token)) {
          throw ApiError("Invalid refresh token", 401, {}, "invalidToken");
        }
  
        const newToken = generateToken({
          id: admin.id,
          email: admin.email,
        is_active: admin.is_active,
        });
  
        const newRefreshToken = generateRefreshToken({
          id: admin.id,
          email: admin.email,
        is_active: admin.is_active,
        });
  
        // 4. Replace refresh_tokens with ONLY the new token
      await prisma.admin.update({
        where: { id: admin.id },
        data: {
          refresh_tokens: [newRefreshToken],
        },
      });
  
      // 5. Fetch updated user
      const updatedUser = await prisma.admin.findUnique({
        where: { id: admin.id },
      });
  
        // 6. Return new token pair
        return {
          admin: sanitizeUser(updatedUser),
          token: newToken,
          refreshToken: newRefreshToken,
        };
    }),
  
    // FORGOT PASSWORD
    forgotPassword: asyncFunctionHandler(async (email) => {
      const admin = await prisma.admin.findUnique({ where: { email } });
      if (!admin) return;
  
        // Generate password reset token
      const resetToken = generatePasswordResetToken();
        const resetExpires = new Date(Date.now() + 3600000); // 1 hour
  
        // Save reset token
      await prisma.admin.update({
        where: { id: admin.id },
        data: {
          password_reset_token: resetToken,
          password_reset_expires: resetExpires,
        },
      });
  
        return {
          message: "Password reset email sent",
          resetToken, // In production, this would be sent via email
        };
  
    }),
  
    // RESET PASSWORD
    resetPassword: asyncFunctionHandler(async (token, newPassword) => {
      const admin = await prisma.admin.findFirst({
        where: {
          password_reset_token: token,
          password_reset_expires: { gt: new Date() },
        },
      });
  
      if (!admin) {
        throw ApiError("Invalid or expired token", 400, {}, "invalidToken");
      }
  
      const hashedPassword = await hashPassword(newPassword, 10);
  await prisma.admin.update({
        where: { id: admin.id },
        data: {
          password: hashedPassword,
          password_reset_token: null,
          password_reset_expires: null,
        },
      });
  
        return { message: "Password reset successfully" };
    }),
  
    // CHANGE PASSWORD
    changePassword: asyncFunctionHandler(async (id, oldPassword, newPassword) => {
        // Find user
        const admin = await prisma.admin.findUnique({
          where: { id },
        });
  
        if (!admin) {
            throw ApiError("User not found", 404, {}, "userNotFound");
          }
  
          // Verify old password
          const isOldPasswordValid = await comparePassword(
            oldPassword,
            admin.password
          );
          if (!isOldPasswordValid) {
            throw ApiError("Invalid old password", 400, {}, "invalidOldPassword");
          }
  
          // Hash new password
          const hashedPassword = await hashPassword(newPassword);
  
          // Update password
        await prisma.admin.update({
          where: { id },
          data: {
            password: hashedPassword,
          },
        });
  
          return { message: "Password changed successfully" };
      }
    ),
  
    // GET PROFILE
    getUserById: asyncFunctionHandler(async (id) => {
      const admin = await prisma.admin.findUnique({
         where: { id },
    select: {
      id: true,
      email: true,
      first_name: true,
      last_name: true,
      is_active: true,
      refresh_tokens: true,
      created_at: true,
      updated_at: true,
        },
      });
  
      if (!admin) {
          throw ApiError("User not found", 404, {}, "userNotFound");
        }
  
      return sanitizeUser(admin);
    }),
  
    // UPDATE PROFILE
    updateUserById: asyncFunctionHandler(async (id, first_name, last_name) => {
      const admin = await prisma.admin.update({
        where: { id },
        data: {
          first_name,
          last_name,
        },
        select: {
      id: true,
      email: true,
      first_name: true,
      last_name: true,
      is_active: true,
      refresh_tokens: true,
      created_at: true,
      updated_at: true,
        },
      });
  
      if (!admin) {
          return null;
        }
  
      return sanitizeUser(admin);
    }),

    // GET ALL ADMINS
    getAllAdmins: asyncFunctionHandler(async () => {
      const admins = await prisma.admin.findMany({
        select: {
          id: true,
          email: true,
          first_name: true,
          last_name: true,
          is_active: true,
          created_at: true,
          updated_at: true,
        },
      });
  
      return admins.map(sanitizeUser);
    }),
    
    getAllCustomers: asyncFunctionHandler(async () => {
      const customers = await prisma.customer.findMany({
        select: {
          id: true,
          email: true,
          first_name: true,
          last_name: true,
          is_active: true,
          created_at: true,
          updated_at: true,
        },
      });
  
      return customers.map(sanitizeUser);
    }),
  
  };
  