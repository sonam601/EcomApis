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
  
  
  export const customerService = {
    // Register a new user
    register: asyncFunctionHandler(async ({ email, password, firstName, lastName, role_id }) => {
      const existingUser = await prisma.customer.findUnique({ where: { email } });
      if (existingUser) {
        throw ApiError("Email already in use", 400, {}, "validationError");
      }
  
      const hashedPassword = await hashPassword(password);
      const newCustomer = await prisma.customer.create({
        data: {
          email,
          password: hashedPassword,
          first_name: firstName,
          last_name: lastName,
          role_id,
        },
      });
      const customer = serializeBigInt(newCustomer);
  
      // Generate tokens
      const token = generateToken({ id: customer.id, email: customer.email, is_active: customer.is_active });
      const refreshToken = generateRefreshToken({
        id: customer.id,
        email: customer.email,
        is_active: customer.is_active,
      });
  
      // Save refresh token
      await prisma.customer.update({
        where: { id: customer.id },
        data: { refresh_tokens: [refreshToken] },
      });
  
      return {
        customer: sanitizeUser(customer),
        token,
        refreshToken,
      };
    }),
  
    // LOGIN
    login: asyncFunctionHandler(async ({ email, password }) => {
      const newCustomer = await prisma.customer.findUnique({ where: { email } });
      if (!newCustomer) {
        throw ApiError("Invalid credentials", 401, {}, "invalidCredentials");
      }
  
      const customer = serializeBigInt(newCustomer);
  
      const isPasswordValid = await comparePassword(password, customer.password);
      if (!isPasswordValid) {
        throw ApiError("Invalid credentials", 401, {}, "invalidCredentials");
      }
  
      // Generate tokens
      const token = generateToken({ id: customer.id, email: customer.email, is_active: customer.is_active });
      const refreshToken = generateRefreshToken({
        id: customer.id,
        email: customer.email,
        is_active: customer.is_active,
      });
  
      // Save refresh token
      await prisma.customer.update({
        where: { id: customer.id },
        data: {
          refresh_tokens: {
            push: refreshToken,
          },
        },
      });
  
      return {
        customer: sanitizeUser(customer),
        token,
        refreshToken,
      };
    }),
  
    // LOGOUT
    logout: asyncFunctionHandler(async (id) => {
      await prisma.customer.update({
        where: { id: id },
        data: { refresh_tokens: [] },
      });
      return { message: "Logged out successfully" };
    }),
  
    // REFRESH TOKEN
    refreshToken: asyncFunctionHandler(async (token) => {
        const payload = verifyRefreshToken(token);
        const nonSerAdmin = await prisma.customer.findUnique({ where: { id: payload.id } });
  
        const customer = serializeBigInt(nonSerAdmin);
  
        if (!customer || !customer.refresh_tokens.includes(token)) {
          throw ApiError("Invalid refresh token", 401, {}, "invalidToken");
        }
  
        const newToken = generateToken({
          id: customer.id,
          email: customer.email,
        is_active: customer.is_active,
        });
  
        const newRefreshToken = generateRefreshToken({
          id: customer.id,
          email: customer.email,
        is_active: customer.is_active,
        });
  
        // 4. Replace refresh_tokens with ONLY the new token
      await prisma.customer.update({
        where: { id: customer.id },
        data: {
          refresh_tokens: [newRefreshToken],
        },
      });
  
      // 5. Fetch updated user
      const updatedUser = await prisma.customer.findUnique({
        where: { id: customer.id },
      });
  
        // 6. Return new token pair
        return {
          customer: sanitizeUser(updatedUser),
          token: newToken,
          refreshToken: newRefreshToken,
        };
    }),
  
    // FORGOT PASSWORD
    forgotPassword: asyncFunctionHandler(async (email) => {
      const customer = await prisma.customer.findUnique({ where: { email } });
      if (!customer) return;
  
        // Generate password reset token
      const resetToken = generatePasswordResetToken();
        const resetExpires = new Date(Date.now() + 3600000); // 1 hour
  
        // Save reset token
      await prisma.customer.update({
        where: { id: customer.id },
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
      const customer = await prisma.customer.findFirst({
        where: {
          password_reset_token: token,
          password_reset_expires: { gt: new Date() },
        },
      });
  
      if (!customer) {
        throw ApiError("Invalid or expired token", 400, {}, "invalidToken");
      }
  
      const hashedPassword = await hashPassword(newPassword, 10);
  await prisma.customer.update({
        where: { id: customer.id },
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
        const customer = await prisma.customer.findUnique({
          where: { id },
        });
  
        if (!customer) {
            throw ApiError("User not found", 404, {}, "userNotFound");
          }
  
          // Verify old password
          const isOldPasswordValid = await comparePassword(
            oldPassword,
            customer.password
          );
          if (!isOldPasswordValid) {
            throw ApiError("Invalid old password", 400, {}, "invalidOldPassword");
          }
  
          // Hash new password
          const hashedPassword = await hashPassword(newPassword);
  
          // Update password
        await prisma.customer.update({
          where: { id },
          data: {
            password: hashedPassword,
          },
        });
  
          return { message: "Password changed successfully" };
      }),
  
    // GET PROFILE
    getUserById: asyncFunctionHandler(async (id) => {
      const customer = await prisma.customer.findUnique({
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
  
      if (!customer) {
          throw ApiError("User not found", 404, {}, "userNotFound");
        }
  
      return sanitizeUser(customer);
    }),
  
    // UPDATE PROFILE
    updateUserById: asyncFunctionHandler(async (id, first_name, last_name) => {
      const customer = await prisma.customer.update({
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
  
      if (!customer) {
          return null;
        }
  
      return sanitizeUser(customer);
    }),
  
  };
  