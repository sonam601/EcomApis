import { jest } from '@jest/globals';
import {
  registerAdmin,
  adminLogin,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  changePassword,
  getProfile,
  updateProfile,
  getAdmins,
  getAllCustomers,
} from "../controllers/admin.controller.js";
import { adminService } from "../services/index.service.js";

// Mock the service
jest.mock("../services/index.service.js", () => ({
  adminService: {
    register: jest.fn(),
    login: jest.fn(),
    logout: jest.fn(),
    refreshToken: jest.fn(),
    forgotPassword: jest.fn(),
    resetPassword: jest.fn(),
    changePassword: jest.fn(),
    getUserById: jest.fn(),
    updateUserById: jest.fn(),
    getAllAdmins: jest.fn(),
    getAllCustomers: jest.fn(),
  },
}));

describe("Admin Controller", () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {},
      headers: {},
      user: null,
    // context for transactions
      context: {},
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();

    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe("registerAdmin", () => {
    it("should register a new admin successfully", async () => {
      const mockAdmin = {
        id: 1n,
        email: "admin@test.com",
        first_name: "John",
        last_name: "Doe",
        token: "access_token",
        refreshToken: "refresh_token",
      };

      req.body = {
        email: "admin@test.com",
        password: "SecurePass@123",
        firstName: "John",
        lastName: "Doe",
        role_id: 1,
      };

      adminService.register.mockResolvedValue({
        admin: mockAdmin,
        token: "access_token",
        refreshToken: "refresh_token",
      });

      await registerAdmin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Admin registered successfully",
        })
      );
    });

    it("should fail when email is missing", async () => {
      req.body = {
        password: "SecurePass@123",
        firstName: "John",
        lastName: "Doe",
      };

      await registerAdmin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when password is missing", async () => {
      req.body = {
        email: "admin@test.com",
        firstName: "John",
        lastName: "Doe",
      };

      await registerAdmin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with invalid email format", async () => {
      req.body = {
        email: "invalid-email",
        password: "SecurePass@123",
        firstName: "John",
        lastName: "Doe",
      };

      await registerAdmin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with weak password", async () => {
      req.body = {
        email: "admin@test.com",
        password: "weak",
        firstName: "John",
        lastName: "Doe",
      };

      await registerAdmin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when email already exists", async () => {
      req.body = {
        email: "admin@test.com",
        password: "SecurePass@123",
        firstName: "John",
        lastName: "Doe",
      };

      const error = new Error("Email already in use");
      error.statusCode = 400;
      adminService.register.mockRejectedValue(error);

      await registerAdmin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("adminLogin", () => {
    it("should login successfully with valid credentials", async () => {
      const mockAdmin = {
        id: 1n,
        email: "admin@test.com",
        first_name: "John",
        last_name: "Doe",
        is_active: true,
      };

      req.body = {
        email: "admin@test.com",
        password: "SecurePass@123",
      };

      adminService.login.mockResolvedValue({
        admin: mockAdmin,
        token: "access_token",
        refreshToken: "refresh_token",
      });

      await adminLogin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Login successful",
        })
      );
    });

    it("should fail when email is missing", async () => {
      req.body = {
        password: "SecurePass@123",
      };

      await adminLogin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when password is missing", async () => {
      req.body = {
        email: "admin@test.com",
      };

      await adminLogin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with invalid email format", async () => {
      req.body = {
        email: "invalid-email",
        password: "SecurePass@123",
      };

      await adminLogin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with invalid credentials", async () => {
      req.body = {
        email: "admin@test.com",
        password: "WrongPassword@123",
      };

      const error = new Error("Invalid credentials");
      error.statusCode = 401;
      adminService.login.mockRejectedValue(error);

      await adminLogin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("logout", () => {
    it("should logout successfully", async () => {
      req.user = { id: 1 };

      adminService.logout.mockResolvedValue({
        message: "Logged out successfully",
      });

      await logout(req, res, next);

      expect(adminService.logout).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Logout successful",
      });
    });

    it("should fail when user is not authenticated", async () => {
      req.user = null;

      await logout(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("refreshToken", () => {
    it("should refresh token successfully", async () => {
      const mockAdmin = {
        id: 1n,
        email: "admin@test.com",
        first_name: "John",
        last_name: "Doe",
        is_active: true,
      };

      req.headers.authorization = "Bearer old_refresh_token";

      adminService.refreshToken.mockResolvedValue({
        admin: mockAdmin,
        token: "new_access_token",
        refreshToken: "new_refresh_token",
      });

      await refreshToken(req, res, next);

      expect(adminService.refreshToken).toHaveBeenCalledWith("old_refresh_token");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Token refreshed successfully",
        })
      );
    });

    it("should fail when refresh token is missing", async () => {
      req.headers.authorization = "";

      await refreshToken(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when authorization header is invalid", async () => {
      req.headers.authorization = "InvalidFormat";

      await refreshToken(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with invalid refresh token", async () => {
      req.headers.authorization = "Bearer invalid_token";

      const error = new Error("Invalid refresh token");
      error.statusCode = 401;
      adminService.refreshToken.mockRejectedValue(error);

      await refreshToken(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("forgotPassword", () => {
    it("should send password reset email successfully", async () => {
      req.body = {
        email: "admin@test.com",
      };

      adminService.forgotPassword.mockResolvedValue();

      await forgotPassword(req, res, next);

      expect(adminService.forgotPassword).toHaveBeenCalledWith("admin@test.com");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Password reset email sent successfully",
      });
    });

    it("should fail when email is missing", async () => {
      req.body = {};

      await forgotPassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with invalid email format", async () => {
      req.body = {
        email: "invalid-email",
      };

      await forgotPassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should handle non-existent email gracefully", async () => {
      req.body = {
        email: "nonexistent@test.com",
      };

      adminService.forgotPassword.mockResolvedValue();

      await forgotPassword(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe("resetPassword", () => {
    it("should reset password successfully", async () => {
      req.body = {
        token: "valid_reset_token",
        newPassword: "NewSecurePass@123",
      };

      adminService.resetPassword.mockResolvedValue({
        message: "Password reset successfully",
      });

      await resetPassword(req, res, next);

      expect(adminService.resetPassword).toHaveBeenCalledWith(
        "valid_reset_token",
        "NewSecurePass@123"
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Password reset successfully",
      });
    });

    it("should fail when token is missing", async () => {
      req.body = {
        newPassword: "NewSecurePass@123",
      };

      await resetPassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when newPassword is missing", async () => {
      req.body = {
        token: "valid_reset_token",
      };

      await resetPassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with weak password", async () => {
      req.body = {
        token: "valid_reset_token",
        newPassword: "weak",
      };

      await resetPassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with invalid or expired token", async () => {
      req.body = {
        token: "invalid_token",
        newPassword: "NewSecurePass@123",
      };

      const error = new Error("Invalid or expired token");
      error.statusCode = 400;
      adminService.resetPassword.mockRejectedValue(error);

      await resetPassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("changePassword", () => {
    it("should change password successfully", async () => {
      req.user = { id: 1 };
      req.body = {
        oldPassword: "OldPass@123",
        newPassword: "NewSecurePass@123",
      };

      adminService.changePassword.mockResolvedValue({
        message: "Password changed successfully",
      });

      await changePassword(req, res, next);

      expect(adminService.changePassword).toHaveBeenCalledWith(
        1,
        "OldPass@123",
        "NewSecurePass@123"
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Password changed successfully",
      });
    });

    it("should fail when user is not authenticated", async () => {
      req.user = null;
      req.body = {
        oldPassword: "OldPass@123",
        newPassword: "NewSecurePass@123",
      };

      await changePassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when oldPassword is missing", async () => {
      req.user = { id: 1 };
      req.body = {
        newPassword: "NewSecurePass@123",
      };

      await changePassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when newPassword is missing", async () => {
      req.user = { id: 1 };
      req.body = {
        oldPassword: "OldPass@123",
      };

      await changePassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with weak new password", async () => {
      req.user = { id: 1 };
      req.body = {
        oldPassword: "OldPass@123",
        newPassword: "weak",
      };

      await changePassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with invalid old password", async () => {
      req.user = { id: 1 };
      req.body = {
        oldPassword: "WrongOldPass@123",
        newPassword: "NewSecurePass@123",
      };

      const error = new Error("Invalid old password");
      error.statusCode = 400;
      adminService.changePassword.mockRejectedValue(error);

      await changePassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("getProfile", () => {
    it("should get profile successfully", async () => {
      const mockProfile = {
        id: 1n,
        email: "admin@test.com",
        first_name: "John",
        last_name: "Doe",
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.user = { id: 1 };

      adminService.getUserById.mockResolvedValue(mockProfile);

      await getProfile(req, res, next);

      expect(adminService.getUserById).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Profile retrieved successfully",
        })
      );
    });

    it("should fail when user is not authenticated", async () => {
      req.user = null;

      await getProfile(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when user is not found", async () => {
      req.user = { id: 999 };

      adminService.getUserById.mockResolvedValue(null);

      await getProfile(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("updateProfile", () => {
    it("should update profile successfully", async () => {
      const mockUpdatedProfile = {
        id: 1n,
        email: "admin@test.com",
        first_name: "Jane",
        last_name: "Smith",
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.user = { id: 1 };
      req.body = {
        firstName: "Jane",
        lastName: "Smith",
      };

      adminService.updateUserById.mockResolvedValue(mockUpdatedProfile);

      await updateProfile(req, res, next);

      expect(adminService.updateUserById).toHaveBeenCalledWith(1, "Jane", "Smith");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Profile updated successfully",
        })
      );
    });

    it("should fail when user is not authenticated", async () => {
      req.user = null;
      req.body = {
        firstName: "Jane",
        lastName: "Smith",
      };

      await updateProfile(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when user is not found", async () => {
      req.user = { id: 999 };
      req.body = {
        firstName: "Jane",
        lastName: "Smith",
      };

      adminService.updateUserById.mockResolvedValue(null);

      await updateProfile(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("getAdmins", () => {
    it("should get all admins successfully", async () => {
      const mockAdmins = [
        {
          id: 1n,
          email: "admin1@test.com",
          first_name: "John",
          last_name: "Doe",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 2n,
          email: "admin2@test.com",
          first_name: "Jane",
          last_name: "Smith",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.user = { id: 1 };

      adminService.getAllAdmins.mockResolvedValue(mockAdmins);

      await getAdmins(req, res, next);

      expect(adminService.getAllAdmins).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Admins retrieved successfully",
        })
      );
    });

    it("should fail when user is not authenticated", async () => {
      req.user = null;

      await getAdmins(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should return empty array when no admins exist", async () => {
      req.user = { id: 1 };

      adminService.getAllAdmins.mockResolvedValue([]);

      await getAdmins(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.any(Array),
        })
      );
    });
  });

  describe("getAllCustomers", () => {
    it("should get all customers successfully", async () => {
      const mockCustomers = [
        {
          id: 1n,
          email: "customer1@test.com",
          first_name: "John",
          last_name: "Doe",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 2n,
          email: "customer2@test.com",
          first_name: "Jane",
          last_name: "Smith",
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.user = { id: 1 };

      adminService.getAllCustomers.mockResolvedValue(mockCustomers);

      await getAllCustomers(req, res, next);

      expect(adminService.getAllCustomers).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Customers retrieved successfully",
        })
      );
    });

    it("should fail when user is not authenticated", async () => {
      req.user = null;

      await getAllCustomers(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should return empty array when no customers exist", async () => {
      req.user = { id: 1 };

      adminService.getAllCustomers.mockResolvedValue([]);

      await getAllCustomers(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.any(Array),
        })
      );
    });
  });
});
