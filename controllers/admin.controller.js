import { asyncHandler } from "../middlewares/errorHandler.js";
import { ApiError } from "../middlewares/errorHandler.js";
import { adminService } from "../services/index.service.js";
import { isValidEmail, serializeBigInt, validatePassword } from "../utils/auth.utils.js";

/**
 * Register a new admin
 */
export const registerAdmin = asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName, role_id = 1 } = req.body; // Assuming role_id 1 is for admin
  // Validation
  if (!email || !password) {
    throw ApiError(
      "Incorrect email or password",
      400,
      {},
      "validationError"
    );
  }

  if (!isValidEmail(email)) {
    throw ApiError("Invalid email format", 400, {}, "validationError");
  }

  const passwordValidation = validatePassword(password);
  if (!passwordValidation.isValid) {
    throw ApiError(
      "Password validation failed. Password must be at least 8 characters long.",
      400,
      { errors: passwordValidation.errors },
      "validationError"
    );
  }

  const result = await adminService.register({
    email,
    password,
    firstName,
    lastName,
    role_id,
  });

  res.status(201).json({
    message: "Admin registered successfully",
    data: serializeBigInt(result),
  });
});

/**
 * Login user
 */
export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    throw ApiError(
      "Email and password are required",
      400,
      {},
      "validationError"
    );
  }

  if (!isValidEmail(email)) {
    throw ApiError("Invalid email format", 400, {}, "validationError");
  }

  const result = await adminService.login({ email, password });

  res.status(200).json({
    message: "Login successful",
    data: serializeBigInt(result),
  });
});

/**
 * Logout user
 */
export const logout = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw ApiError(
      "Authentication required",
      401,
      {},
      "authenticationRequired"
    );
  }

  await adminService.logout(req.user.id);

  res.status(200).json({
    message: "Logout successful",
  });
});

/**
 * Refresh access token
 */
export const refreshToken = asyncHandler(async (req, res) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw ApiError("Refresh token is required in Authorization header", 400, {}, "validationError");
  }

  const refreshToken = authHeader.split(' ')[1];

  const result = await adminService.refreshToken(refreshToken);

  res.status(200).json({
    message: "Token refreshed successfully",
    data: serializeBigInt(result),
  });
});

/**
 * Forgot password
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw ApiError("Email is required", 400, {}, "validationError");
  }

  if (!isValidEmail(email)) {
    throw ApiError("Invalid email format", 400, {}, "validationError");
  }

  await adminService.forgotPassword(email);

  res.status(200).json({
    message: "Password reset email sent successfully",
  });
});

/**
 * Reset password
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    throw ApiError(
      "Token and new password are required",
      400,
      {},
      "validationError"
    );
  }

  const passwordValidation = validatePassword(newPassword);
  if (!passwordValidation.isValid) {
    throw ApiError(
      "Password validation failed",
      400,
      { errors: passwordValidation.errors },
      "validationError"
    );
  }

  await adminService.resetPassword(token, newPassword);

  res.status(200).json({
    message: "Password reset successfully",
  });
});

/**
 * Change password (authenticated user)
 */
export const changePassword = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw ApiError(
      "Authentication required",
      401,
      {},
      "authenticationRequired"
    );
  }

  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    throw ApiError(
      "Old password and new password are required",
      400,
      {},
      "validationError"
    );
  }

  const passwordValidation = validatePassword(newPassword);
  if (!passwordValidation.isValid) {
    throw ApiError(
      "Password validation failed",
      400,
      { errors: passwordValidation.errors },
      "validationError"
    );
  }

  await adminService.changePassword(req.user.id, oldPassword, newPassword);

  res.status(200).json({
    message: "Password changed successfully",
  });
});

/**
 * Get current user profile
 */
export const getProfile = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw ApiError(
      "Authentication required",
      401,
      {},
      "authenticationRequired"
    );
  }

  const user = await adminService.getUserById(req.user.id);

  if (!user) {
    throw ApiError("User not found", 404, {}, "userNotFound");
  }

  res.status(200).json({
    message: "Profile retrieved successfully",
    data: serializeBigInt(user),
  });
});

/**
 * Update user profile
 */
export const updateProfile = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw ApiError(
      "Authentication required",
      401,
      {},
      "authenticationRequired"
    );
  }

  const { firstName, lastName } = req.body;

  const user = await adminService.updateUserById(req.user.id, firstName, lastName);

  if (!user) {
    throw ApiError("User not found", 404, {}, "userNotFound");
  }

  res.status(200).json({
    message: "Profile updated successfully",
    data: { firstName, lastName }
  });
});

export const getAdmins = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw ApiError(
      "Authentication required",
      401,
      {},
      "authenticationRequired"
    );
  }

  const admins = await adminService.getAllAdmins();

  res.status(200).json({
    message: "Admins retrieved successfully",
    data: serializeBigInt(admins),
  });
});

export const getAllCustomers = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw ApiError(
      "Authentication required",
      401,
      {},
      "authenticationRequired"
    );
  }

  const customers = await adminService.getAllCustomers();

  res.status(200).json({
    message: "Customers retrieved successfully",
    data: serializeBigInt(customers),
  });
});