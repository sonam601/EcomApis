import { jest } from '@jest/globals';
import {
  registerCustomer,
  customerLogin,
  customerLogout,
  customerRefreshToken,
  customerForgotPassword,
  customerResetPassword,
  customerChangePassword,
  customerGetProfile,
  customerUpdateProfile,
} from "../controllers/customer.controller.js";
import { customerService } from "../services/index.service.js";

// Mock the service
jest.mock("../services/index.service.js", () => ({
  customerService: {
    register: jest.fn(),
    login: jest.fn(),
    logout: jest.fn(),
    refreshToken: jest.fn(),
    forgotPassword: jest.fn(),
    resetPassword: jest.fn(),
    changePassword: jest.fn(),
    getUserById: jest.fn(),
    updateUserById: jest.fn(),
  },
}));

describe("Customer Controller", () => {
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

  describe("registerCustomer", () => {
    it("should register a new customer successfully", async () => {
      const mockCustomer = {
        id: 1n,
        email: "customer@test.com",
        first_name: "John",
        last_name: "Doe",
        token: "access_token",
        refreshToken: "refresh_token",
      };

      req.body = {
        email: "customer@test.com",
        password: "SecurePass@123",
        firstName: "John",
        lastName: "Doe",
      };

      customerService.register.mockResolvedValue({
        customer: mockCustomer,
        token: "access_token",
        refreshToken: "refresh_token",
      });

      await registerCustomer(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Customer registered successfully",
        })
      );
    });

    it("should register customer with default role_id of 2", async () => {
      const mockCustomer = {
        id: 1n,
        email: "customer@test.com",
        first_name: "Jane",
        last_name: "Smith",
      };

      req.body = {
        email: "customer@test.com",
        password: "SecurePass@123",
        firstName: "Jane",
        lastName: "Smith",
      };

      customerService.register.mockResolvedValue({
        customer: mockCustomer,
        token: "access_token",
        refreshToken: "refresh_token",
      });

      await registerCustomer(req, res, next);

      expect(customerService.register).toHaveBeenCalledWith(
        expect.objectContaining({
          role_id: 2,
        })
      );
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it("should fail when email is missing", async () => {
      req.body = {
        password: "SecurePass@123",
        firstName: "John",
        lastName: "Doe",
      };

      await registerCustomer(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when password is missing", async () => {
      req.body = {
        email: "customer@test.com",
        firstName: "John",
        lastName: "Doe",
      };

      await registerCustomer(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with invalid email format", async () => {
      req.body = {
        email: "invalid-email",
        password: "SecurePass@123",
        firstName: "John",
        lastName: "Doe",
      };

      await registerCustomer(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with weak password", async () => {
      req.body = {
        email: "customer@test.com",
        password: "weak",
        firstName: "John",
        lastName: "Doe",
      };

      await registerCustomer(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when email already exists", async () => {
      req.body = {
        email: "customer@test.com",
        password: "SecurePass@123",
        firstName: "John",
        lastName: "Doe",
      };

      const error = new Error("Email already in use");
      error.statusCode = 400;
      customerService.register.mockRejectedValue(error);

      await registerCustomer(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("customerLogin", () => {
    it("should login successfully with valid credentials", async () => {
      const mockCustomer = {
        id: 1n,
        email: "customer@test.com",
        first_name: "John",
        last_name: "Doe",
        is_active: true,
      };

      req.body = {
        email: "customer@test.com",
        password: "SecurePass@123",
      };

      customerService.login.mockResolvedValue({
        customer: mockCustomer,
        token: "access_token",
        refreshToken: "refresh_token",
      });

      await customerLogin(req, res, next);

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

      await customerLogin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when password is missing", async () => {
      req.body = {
        email: "customer@test.com",
      };

      await customerLogin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with invalid email format", async () => {
      req.body = {
        email: "invalid-email",
        password: "SecurePass@123",
      };

      await customerLogin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with invalid credentials", async () => {
      req.body = {
        email: "customer@test.com",
        password: "WrongPassword@123",
      };

      const error = new Error("Invalid credentials");
      error.statusCode = 401;
      customerService.login.mockRejectedValue(error);

      await customerLogin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("customerLogout", () => {
    it("should logout successfully", async () => {
      req.user = { id: 1 };

      customerService.logout.mockResolvedValue({
        message: "Logged out successfully",
      });

      await customerLogout(req, res, next);

      expect(customerService.logout).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Logout successful",
      });
    });

    it("should fail when user is not authenticated", async () => {
      req.user = null;

      await customerLogout(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("customerRefreshToken", () => {
    it("should refresh token successfully", async () => {
      const mockCustomer = {
        id: 1n,
        email: "customer@test.com",
        first_name: "John",
        last_name: "Doe",
        is_active: true,
      };

      req.headers.authorization = "Bearer old_refresh_token";

      customerService.refreshToken.mockResolvedValue({
        customer: mockCustomer,
        token: "new_access_token",
        refreshToken: "new_refresh_token",
      });

      await customerRefreshToken(req, res, next);

      expect(customerService.refreshToken).toHaveBeenCalledWith("old_refresh_token");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Token refreshed successfully",
        })
      );
    });

    it("should fail when refresh token is missing", async () => {
      req.headers.authorization = "";

      await customerRefreshToken(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when authorization header is invalid", async () => {
      req.headers.authorization = "InvalidFormat";

      await customerRefreshToken(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with invalid refresh token", async () => {
      req.headers.authorization = "Bearer invalid_token";

      const error = new Error("Invalid refresh token");
      error.statusCode = 401;
      customerService.refreshToken.mockRejectedValue(error);

      await customerRefreshToken(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("customerForgotPassword", () => {
    it("should send password reset email successfully", async () => {
      req.body = {
        email: "customer@test.com",
      };

      customerService.forgotPassword.mockResolvedValue();

      await customerForgotPassword(req, res, next);

      expect(customerService.forgotPassword).toHaveBeenCalledWith("customer@test.com");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Password reset email sent successfully",
      });
    });

    it("should fail when email is missing", async () => {
      req.body = {};

      await customerForgotPassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with invalid email format", async () => {
      req.body = {
        email: "invalid-email",
      };

      await customerForgotPassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should handle non-existent email gracefully", async () => {
      req.body = {
        email: "nonexistent@test.com",
      };

      customerService.forgotPassword.mockResolvedValue();

      await customerForgotPassword(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe("customerResetPassword", () => {
    it("should reset password successfully", async () => {
      req.body = {
        token: "valid_reset_token",
        newPassword: "NewSecurePass@123",
      };

      customerService.resetPassword.mockResolvedValue({
        message: "Password reset successfully",
      });

      await customerResetPassword(req, res, next);

      expect(customerService.resetPassword).toHaveBeenCalledWith(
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

      await customerResetPassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when newPassword is missing", async () => {
      req.body = {
        token: "valid_reset_token",
      };

      await customerResetPassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with weak password", async () => {
      req.body = {
        token: "valid_reset_token",
        newPassword: "weak",
      };

      await customerResetPassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with invalid or expired token", async () => {
      req.body = {
        token: "invalid_token",
        newPassword: "NewSecurePass@123",
      };

      const error = new Error("Invalid or expired token");
      error.statusCode = 400;
      customerService.resetPassword.mockRejectedValue(error);

      await customerResetPassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("customerChangePassword", () => {
    it("should change password successfully", async () => {
      req.user = { id: 1 };
      req.body = {
        oldPassword: "OldPass@123",
        newPassword: "NewSecurePass@123",
      };

      customerService.changePassword.mockResolvedValue({
        message: "Password changed successfully",
      });

      await customerChangePassword(req, res, next);

      expect(customerService.changePassword).toHaveBeenCalledWith(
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

      await customerChangePassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when oldPassword is missing", async () => {
      req.user = { id: 1 };
      req.body = {
        newPassword: "NewSecurePass@123",
      };

      await customerChangePassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when newPassword is missing", async () => {
      req.user = { id: 1 };
      req.body = {
        oldPassword: "OldPass@123",
      };

      await customerChangePassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail with weak new password", async () => {
      req.user = { id: 1 };
      req.body = {
        oldPassword: "OldPass@123",
        newPassword: "weak",
      };

      await customerChangePassword(req, res, next);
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
      customerService.changePassword.mockRejectedValue(error);

      await customerChangePassword(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("customerGetProfile", () => {
    it("should get profile successfully", async () => {
      const mockProfile = {
        id: 1n,
        email: "customer@test.com",
        first_name: "John",
        last_name: "Doe",
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.user = { id: 1 };

      customerService.getUserById.mockResolvedValue(mockProfile);

      await customerGetProfile(req, res, next);

      expect(customerService.getUserById).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Profile retrieved successfully",
        })
      );
    });

    it("should fail when user is not authenticated", async () => {
      req.user = null;

      await customerGetProfile(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when user is not found", async () => {
      req.user = { id: 999 };

      customerService.getUserById.mockResolvedValue(null);

      await customerGetProfile(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("customerUpdateProfile", () => {
    it("should update profile successfully", async () => {
      const mockUpdatedProfile = {
        id: 1n,
        email: "customer@test.com",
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

      customerService.updateUserById.mockResolvedValue(mockUpdatedProfile);

      await customerUpdateProfile(req, res, next);

      expect(customerService.updateUserById).toHaveBeenCalledWith(1, "Jane", "Smith");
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

      await customerUpdateProfile(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should fail when user is not found", async () => {
      req.user = { id: 999 };
      req.body = {
        firstName: "Jane",
        lastName: "Smith",
      };

      customerService.updateUserById.mockResolvedValue(null);

      await customerUpdateProfile(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should update with only firstName", async () => {
      const mockUpdatedProfile = {
        id: 1n,
        email: "customer@test.com",
        first_name: "Jane",
        last_name: "Doe",
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.user = { id: 1 };
      req.body = {
        firstName: "Jane",
      };

      customerService.updateUserById.mockResolvedValue(mockUpdatedProfile);

      await customerUpdateProfile(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
    });

    it("should update with only lastName", async () => {
      const mockUpdatedProfile = {
        id: 1n,
        email: "customer@test.com",
        first_name: "John",
        last_name: "Smith",
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.user = { id: 1 };
      req.body = {
        lastName: "Smith",
      };

      customerService.updateUserById.mockResolvedValue(mockUpdatedProfile);

      await customerUpdateProfile(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe("Integration scenarios", () => {
    it("should handle complete customer workflow", async () => {
      // Register
      const newCustomer = {
        id: 1n,
        email: "newcustomer@test.com",
        first_name: "Alice",
        last_name: "Johnson",
        token: "access_token",
        refreshToken: "refresh_token",
      };

      req.body = {
        email: "newcustomer@test.com",
        password: "SecurePass@123",
        firstName: "Alice",
        lastName: "Johnson",
      };

      customerService.register.mockResolvedValue({
        customer: newCustomer,
        token: "access_token",
        refreshToken: "refresh_token",
      });

      await registerCustomer(req, res, next);
      expect(res.status).toHaveBeenCalledWith(201);

      // Login
      jest.clearAllMocks();
      req.body = {
        email: "newcustomer@test.com",
        password: "SecurePass@123",
      };

      customerService.login.mockResolvedValue({
        customer: newCustomer,
        token: "access_token",
        refreshToken: "refresh_token",
      });

      await customerLogin(req, res, next);
      expect(res.status).toHaveBeenCalledWith(200);

      // Get Profile
      jest.clearAllMocks();
      req.user = { id: 1 };
      customerService.getUserById.mockResolvedValue(newCustomer);
      await customerGetProfile(req, res, next);
      expect(res.status).toHaveBeenCalledWith(200);

      // Update Profile
      jest.clearAllMocks();
      req.user = { id: 1 };
      req.body = { firstName: "Alicia", lastName: "J" };
      const updatedCustomer = { ...newCustomer, first_name: "Alicia", last_name: "J" };
      customerService.updateUserById.mockResolvedValue(updatedCustomer);
      await customerUpdateProfile(req, res, next);
      expect(res.status).toHaveBeenCalledWith(200);

      // Logout
      jest.clearAllMocks();
      req.user = { id: 1 };
      customerService.logout.mockResolvedValue({ message: "Logged out successfully" });
      await customerLogout(req, res, next);
      expect(res.status).toHaveBeenCalledWith(200);
    });

    it("should handle password reset workflow", async () => {
      // Forgot Password
      req.body = { email: "customer@test.com" };
      customerService.forgotPassword.mockResolvedValue();
      await customerForgotPassword(req, res, next);
      expect(res.status).toHaveBeenCalledWith(200);

      // Reset Password
      jest.clearAllMocks();
      req.body = {
        token: "reset_token_123",
        newPassword: "NewPassword@123",
      };
      customerService.resetPassword.mockResolvedValue({
        message: "Password reset successfully",
      });
      await customerResetPassword(req, res, next);
      expect(res.status).toHaveBeenCalledWith(200);
    });

    it("should handle multiple customers login/logout", async () => {
      const customers = [
        { id: 1n, email: "customer1@test.com" },
        { id: 2n, email: "customer2@test.com" },
        { id: 3n, email: "customer3@test.com" },
      ];

      for (const customer of customers) {
        jest.clearAllMocks();
        req.user = { id: customer.id };
        customerService.logout.mockResolvedValue();
        await customerLogout(req, res, next);
        expect(res.status).toHaveBeenCalledWith(200);
      }
    });
  });
});
