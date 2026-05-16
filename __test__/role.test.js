import { jest } from '@jest/globals';
import {
  getAllRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
} from "../controllers/role.controller.js";
import { roleService } from "../services/index.service.js";

// Mock the service
jest.mock("../services/index.service.js", () => ({
  roleService: {
    getAllRoles: jest.fn(),
    getRoleById: jest.fn(),
    createRole: jest.fn(),
    updateRole: jest.fn(),
    deleteRole: jest.fn(),
  },
}));

describe("Role Controller", () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      headers: {},
      context: {},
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

  describe("getAllRoles", () => {
    it("should get all roles successfully", async () => {
      const mockRoles = [
        {
          id: 1,
          role: "Admin",
          permissions: ["read", "write", "delete"],
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 2,
          role: "Customer",
          permissions: ["read"],
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 3,
          role: "Moderator",
          permissions: ["read", "write"],
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      roleService.getAllRoles.mockResolvedValue(mockRoles);

      await getAllRoles(req, res, next);

      expect(roleService.getAllRoles).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(mockRoles);
    });

    it("should return empty array when no roles exist", async () => {
      roleService.getAllRoles.mockResolvedValue([]);

      await getAllRoles(req, res, next);

      expect(res.json).toHaveBeenCalledWith([]);
    });

    it("should handle roles with various permission levels", async () => {
      const mockRoles = [
        {
          id: 1,
          role: "SuperAdmin",
          permissions: ["read", "write", "delete", "manage_users"],
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      roleService.getAllRoles.mockResolvedValue(mockRoles);

      await getAllRoles(req, res, next);

      expect(res.json).toHaveBeenCalledWith(mockRoles);
      expect(res.json).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            role: "SuperAdmin",
          }),
        ])
      );
    });

    it("should handle service errors gracefully", async () => {
      const error = new Error("Database error");
      roleService.getAllRoles.mockRejectedValue(error);

      await getAllRoles(req, res, next);
      
      // asyncHandler catches error and calls next(error)
      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("getRoleById", () => {
    it("should get role by ID successfully", async () => {
      const mockRole = {
        id: 1,
        role: "Admin",
        permissions: ["read", "write", "delete"],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";

      roleService.getRoleById.mockResolvedValue(mockRole);

      await getRoleById(req, res, next);

      expect(roleService.getRoleById).toHaveBeenCalledWith("1");
      expect(res.json).toHaveBeenCalledWith(mockRole);
    });

    it("should return 404 when role is not found", async () => {
      req.params.id = "999";

      roleService.getRoleById.mockResolvedValue(null);

      await getRoleById(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Role not found",
      });
    });

    it("should handle string ID conversion", async () => {
      const mockRole = {
        id: 123,
        role: "Moderator",
        permissions: ["read", "write"],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "123";

      roleService.getRoleById.mockResolvedValue(mockRole);

      await getRoleById(req, res, next);

      expect(roleService.getRoleById).toHaveBeenCalledWith("123");
      expect(res.json).toHaveBeenCalledWith(mockRole);
    });

    it("should handle role with empty permissions array", async () => {
      const mockRole = {
        id: 5,
        role: "Guest",
        permissions: [],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "5";

      roleService.getRoleById.mockResolvedValue(mockRole);

      await getRoleById(req, res, next);

      expect(res.json).toHaveBeenCalledWith(mockRole);
    });

    it("should handle service errors", async () => {
      req.params.id = "1";

      const error = new Error("Database error");
      roleService.getRoleById.mockRejectedValue(error);

      await getRoleById(req, res, next);
      
      // asyncHandler catches error and calls next(error)
      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("createRole", () => {
    it("should create role successfully", async () => {
      const mockRole = {
        id: 4,
        role: "Editor",
        permissions: ["read", "write"],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.body = {
        role: "Editor",
        permissions: ["read", "write"],
      };

      roleService.createRole.mockResolvedValue(mockRole);

      await createRole(req, res, next);

      expect(roleService.createRole).toHaveBeenCalledWith(req.body);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockRole);
    });

    it("should create role with single permission", async () => {
      const mockRole = {
        id: 5,
        role: "Viewer",
        permissions: ["read"],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.body = {
        role: "Viewer",
        permissions: ["read"],
      };

      roleService.createRole.mockResolvedValue(mockRole);

      await createRole(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockRole);
    });

    it("should create role with multiple permissions", async () => {
      const mockRole = {
        id: 6,
        role: "Manager",
        permissions: ["read", "write", "delete", "manage_users", "generate_reports"],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.body = {
        role: "Manager",
        permissions: ["read", "write", "delete", "manage_users", "generate_reports"],
      };

      roleService.createRole.mockResolvedValue(mockRole);

      await createRole(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockRole);
    });

    it("should handle duplicate role name error", async () => {
      req.body = {
        role: "Admin",
        permissions: ["read", "write", "delete"],
      };

      const error = new Error("Role already exists");
      error.statusCode = 400;
      roleService.createRole.mockRejectedValue(error);

      await createRole(req, res, next);
      
      // asyncHandler catches error and calls next(error)
      expect(next).toHaveBeenCalledWith(error);
    });

    it("should handle missing role name", async () => {
      req.body = {
        permissions: ["read"],
      };

      const error = new Error("Missing required fields");
      roleService.createRole.mockRejectedValue(error);

      await createRole(req, res, next);
      
      // asyncHandler catches error and calls next(error)
      expect(next).toHaveBeenCalledWith(error);
    });

    it("should handle service errors", async () => {
      req.body = {
        role: "Test Role",
        permissions: ["read"],
      };

      const error = new Error("Database error");
      roleService.createRole.mockRejectedValue(error);

      await createRole(req, res, next);
      
      // asyncHandler catches error and calls next(error)
      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("updateRole", () => {
    it("should update role successfully", async () => {
      const mockUpdatedRole = {
        id: 1,
        role: "Admin",
        permissions: ["read", "write", "delete", "manage_users"],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = {
        permissions: ["read", "write", "delete", "manage_users"],
      };

      roleService.updateRole.mockResolvedValue(mockUpdatedRole);

      await updateRole(req, res, next);

      expect(roleService.updateRole).toHaveBeenCalledWith("1", req.body);
      expect(res.json).toHaveBeenCalledWith(mockUpdatedRole);
    });

    it("should update only role name", async () => {
      const mockUpdatedRole = {
        id: 2,
        role: "Customer Representative",
        permissions: ["read"],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "2";
      req.body = {
        role: "Customer Representative",
      };

      roleService.updateRole.mockResolvedValue(mockUpdatedRole);

      await updateRole(req, res, next);

      expect(res.json).toHaveBeenCalledWith(mockUpdatedRole);
    });

    it("should update only permissions", async () => {
      const mockUpdatedRole = {
        id: 2,
        role: "Customer",
        permissions: ["read", "write"],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "2";
      req.body = {
        permissions: ["read", "write"],
      };

      roleService.updateRole.mockResolvedValue(mockUpdatedRole);

      await updateRole(req, res, next);

      expect(res.json).toHaveBeenCalledWith(mockUpdatedRole);
    });

    it("should return 404 when role not found", async () => {
      req.params.id = "999";
      req.body = {
        role: "Updated Role",
      };

      roleService.updateRole.mockResolvedValue(null);

      await updateRole(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Role not found or no fields to update",
      });
    });

    it("should return 404 when no fields provided to update", async () => {
      req.params.id = "1";
      req.body = {};

      roleService.updateRole.mockResolvedValue(null);

      await updateRole(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Role not found or no fields to update",
      });
    });

    it("should handle adding permissions to existing role", async () => {
      const mockUpdatedRole = {
        id: 3,
        role: "Moderator",
        permissions: ["read", "write", "delete", "ban_users"],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "3";
      req.body = {
        permissions: ["read", "write", "delete", "ban_users"],
      };

      roleService.updateRole.mockResolvedValue(mockUpdatedRole);

      await updateRole(req, res, next);

      expect(res.json).toHaveBeenCalledWith(mockUpdatedRole);
    });

    it("should handle removing permissions from role", async () => {
      const mockUpdatedRole = {
        id: 1,
        role: "Admin",
        permissions: ["read", "write"],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = {
        permissions: ["read", "write"],
      };

      roleService.updateRole.mockResolvedValue(mockUpdatedRole);

      await updateRole(req, res, next);

      expect(res.json).toHaveBeenCalledWith(mockUpdatedRole);
    });

    it("should handle service errors", async () => {
      req.params.id = "1";
      req.body = {
        role: "Updated Role",
      };

      const error = new Error("Database error");
      roleService.updateRole.mockRejectedValue(error);

      await updateRole(req, res, next);
      
      // asyncHandler catches error and calls next(error)
      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("deleteRole", () => {
    it("should delete role successfully", async () => {
      const mockDeletedRole = {
        id: 4,
        role: "Editor",
        permissions: ["read", "write"],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "4";

      roleService.deleteRole.mockResolvedValue(mockDeletedRole);

      await deleteRole(req, res, next);

      expect(roleService.deleteRole).toHaveBeenCalledWith("4");
      expect(res.json).toHaveBeenCalledWith({
        message: "Role deleted",
        role: mockDeletedRole,
      });
    });

    it("should return 404 when role not found", async () => {
      req.params.id = "999";

      roleService.deleteRole.mockResolvedValue(null);

      await deleteRole(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Role not found",
      });
    });

    it("should handle delete of non-existent ID", async () => {
      req.params.id = "12345";

      roleService.deleteRole.mockResolvedValue(null);

      await deleteRole(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it("should handle delete of role with custom permissions", async () => {
      const mockDeletedRole = {
        id: 7,
        role: "Custom Role",
        permissions: ["custom_perm_1", "custom_perm_2"],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "7";

      roleService.deleteRole.mockResolvedValue(mockDeletedRole);

      await deleteRole(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        message: "Role deleted",
        role: mockDeletedRole,
      });
    });

    it("should handle foreign key constraint errors", async () => {
      req.params.id = "1";

      const error = new Error("Cannot delete role with associated users");
      error.statusCode = 409;
      roleService.deleteRole.mockRejectedValue(error);

      await deleteRole(req, res, next);
      
      // asyncHandler catches error and calls next(error)
      expect(next).toHaveBeenCalledWith(error);
    });

    it("should handle service errors", async () => {
      req.params.id = "1";

      const error = new Error("Database error");
      roleService.deleteRole.mockRejectedValue(error);

      await deleteRole(req, res, next);
      
      // asyncHandler catches error and calls next(error)
      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("Integration scenarios", () => {
    it("should handle CRUD operations in sequence", async () => {
      // Create
      const newRole = {
        id: 100,
        role: "New Role",
        permissions: ["read"],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.body = {
        role: "New Role",
        permissions: ["read"],
      };

      roleService.createRole.mockResolvedValue(newRole);
      await createRole(req, res, next);
      expect(res.status).toHaveBeenCalledWith(201);

      // Read
      jest.clearAllMocks();
      req.params.id = "100";
      roleService.getRoleById.mockResolvedValue(newRole);
      await getRoleById(req, res, next);
      expect(res.json).toHaveBeenCalledWith(newRole);

      // Update
      jest.clearAllMocks();
      const updatedRole = {
        ...newRole,
        permissions: ["read", "write"],
      };
      req.params.id = "100";
      req.body = { permissions: ["read", "write"] };
      roleService.updateRole.mockResolvedValue(updatedRole);
      await updateRole(req, res, next);
      expect(res.json).toHaveBeenCalledWith(updatedRole);

      // Delete
      jest.clearAllMocks();
      req.params.id = "100";
      roleService.deleteRole.mockResolvedValue(newRole);
      await deleteRole(req, res, next);
      expect(res.json).toHaveBeenCalledWith({
        message: "Role deleted",
        role: newRole,
      });
    });

    it("should handle multiple roles in list", async () => {
      const roles = Array.from({ length: 5 }, (_, i) => ({
        id: i + 1,
        role: `Role ${i + 1}`,
        permissions: ["read"],
        created_at: new Date(),
        updated_at: new Date(),
      }));

      roleService.getAllRoles.mockResolvedValue(roles);

      await getAllRoles(req, res, next);

      expect(res.json).toHaveBeenCalledWith(roles);
      expect(res.json).toHaveBeenCalledWith(expect.arrayContaining(roles));
    });

    it("should handle role with various permission combinations", async () => {
      const roleWithPermissions = {
        id: 8,
        role: "Complex Role",
        permissions: [
          "read",
          "write",
          "delete",
          "manage_users",
          "generate_reports",
          "manage_settings",
        ],
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.body = {
        role: "Complex Role",
        permissions: [
          "read",
          "write",
          "delete",
          "manage_users",
          "generate_reports",
          "manage_settings",
        ],
      };

      roleService.createRole.mockResolvedValue(roleWithPermissions);

      await createRole(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          permissions: expect.arrayContaining([
            "read",
            "write",
            "delete",
            "manage_users",
            "generate_reports",
            "manage_settings",
          ]),
        })
      );
    });
  });
});
