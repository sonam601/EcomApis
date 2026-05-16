import { jest } from '@jest/globals';
import {
  getAllCategories,
  getCategoryById,
  getProductsByCategoryId,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller.js";
import { categoryService } from "../services/index.service.js";

// Mock the service
jest.mock("../services/index.service.js", () => ({
  categoryService: {
    getAllCategories: jest.fn(),
    getCategoryById: jest.fn(),
    getProductsByCategoryId: jest.fn(),
    createCategory: jest.fn(),
    updateCategory: jest.fn(),
    deleteCategory: jest.fn(),
  },
}));

describe("Category Controller", () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      headers: {},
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

  describe("getAllCategories", () => {
    it("should get all categories successfully", async () => {
      const mockCategories = [
        {
          id: 1,
          name: "Electronics",
          description: "Electronic items",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 2,
          name: "Clothing",
          description: "Clothing items",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 3,
          name: "Books",
          description: "Books and magazines",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      categoryService.getAllCategories.mockResolvedValue(mockCategories);

      await getAllCategories(req, res, next);

      expect(categoryService.getAllCategories).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(mockCategories);
    });

    it("should return empty array when no categories exist", async () => {
      categoryService.getAllCategories.mockResolvedValue([]);

      await getAllCategories(req, res, next);

      expect(res.json).toHaveBeenCalledWith([]);
    });

    it("should handle service errors gracefully", async () => {
      const error = new Error("Database error");
      categoryService.getAllCategories.mockRejectedValue(error);

      await getAllCategories(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("getCategoryById", () => {
    it("should get category by ID successfully", async () => {
      const mockCategory = {
        id: 1,
        name: "Electronics",
        description: "Electronic items",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";

      categoryService.getCategoryById.mockResolvedValue(mockCategory);

      await getCategoryById(req, res, next);

      expect(categoryService.getCategoryById).toHaveBeenCalledWith("1");
      expect(res.json).toHaveBeenCalledWith(mockCategory);
    });

    it("should return 404 when category is not found", async () => {
      req.params.id = "999";

      categoryService.getCategoryById.mockResolvedValue(null);

      await getCategoryById(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Category not found",
      });
    });

    it("should handle string ID conversion", async () => {
      const mockCategory = {
        id: 123,
        name: "Books",
        description: "Books and magazines",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "123";

      categoryService.getCategoryById.mockResolvedValue(mockCategory);

      await getCategoryById(req, res, next);

      expect(categoryService.getCategoryById).toHaveBeenCalledWith("123");
      expect(res.json).toHaveBeenCalledWith(mockCategory);
    });

    it("should handle service errors", async () => {
      req.params.id = "1";

      const error = new Error("Database error");
      categoryService.getCategoryById.mockRejectedValue(error);

      await getCategoryById(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("getProductsByCategoryId", () => {
    it("should get products by category ID successfully", async () => {
      const mockProducts = [
        {
          id: 1,
          name: "Laptop",
          price: 999.99,
          category_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 2,
          name: "Mouse",
          price: 29.99,
          category_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.params.id = "1";

      categoryService.getProductsByCategoryId.mockResolvedValue(mockProducts);

      await getProductsByCategoryId(req, res, next);

      expect(categoryService.getProductsByCategoryId).toHaveBeenCalledWith("1");
      expect(res.json).toHaveBeenCalledWith(mockProducts);
    });

    it("should return empty array when no products in category", async () => {
      req.params.id = "1";

      categoryService.getProductsByCategoryId.mockResolvedValue([]);

      await getProductsByCategoryId(req, res, next);

      expect(res.json).toHaveBeenCalledWith([]);
    });

    it("should return products for valid category ID", async () => {
      const mockProducts = [
        {
          id: 10,
          name: "T-Shirt",
          price: 19.99,
          category_id: 2,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.params.id = "2";

      categoryService.getProductsByCategoryId.mockResolvedValue(mockProducts);

      await getProductsByCategoryId(req, res, next);

      expect(categoryService.getProductsByCategoryId).toHaveBeenCalledWith("2");
      expect(res.json).toHaveBeenCalledWith(mockProducts);
    });

    it("should handle service errors", async () => {
      req.params.id = "1";

      const error = new Error("Database error");
      categoryService.getProductsByCategoryId.mockRejectedValue(error);

      await getProductsByCategoryId(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("createCategory", () => {
    it("should create category successfully", async () => {
      const mockCategory = {
        id: 4,
        name: "Home & Garden",
        description: "Home and garden items",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.body = {
        name: "Home & Garden",
        description: "Home and garden items",
      };

      categoryService.createCategory.mockResolvedValue(mockCategory);

      await createCategory(req, res, next);

      expect(categoryService.createCategory).toHaveBeenCalledWith(req.body);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockCategory);
    });

    it("should create category with only name field", async () => {
      const mockCategory = {
        id: 5,
        name: "Sports",
        description: null,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.body = {
        name: "Sports",
      };

      categoryService.createCategory.mockResolvedValue(mockCategory);

      await createCategory(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockCategory);
    });

    it("should handle duplicate category name error", async () => {
      req.body = {
        name: "Electronics",
        description: "Duplicate category",
      };

      const error = new Error("Category already exists");
      error.statusCode = 400;
      categoryService.createCategory.mockRejectedValue(error);

      await createCategory(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should handle missing required fields", async () => {
      req.body = {
        description: "No name provided",
      };

      const error = new Error("Missing required fields");
      categoryService.createCategory.mockRejectedValue(error);

      await createCategory(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should handle service errors", async () => {
      req.body = {
        name: "Test Category",
        description: "Test description",
      };

      const error = new Error("Database error");
      categoryService.createCategory.mockRejectedValue(error);

      await createCategory(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("updateCategory", () => {
    it("should update category successfully", async () => {
      const mockUpdatedCategory = {
        id: 1,
        name: "Electronics & Gadgets",
        description: "Updated description",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = {
        name: "Electronics & Gadgets",
        description: "Updated description",
      };

      categoryService.updateCategory.mockResolvedValue(mockUpdatedCategory);

      await updateCategory(req, res, next);

      expect(categoryService.updateCategory).toHaveBeenCalledWith("1", req.body);
      expect(res.json).toHaveBeenCalledWith(mockUpdatedCategory);
    });

    it("should update only name field", async () => {
      const mockUpdatedCategory = {
        id: 1,
        name: "New Electronics",
        description: "Electronic items",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = {
        name: "New Electronics",
      };

      categoryService.updateCategory.mockResolvedValue(mockUpdatedCategory);

      await updateCategory(req, res, next);

      expect(res.json).toHaveBeenCalledWith(mockUpdatedCategory);
    });

    it("should update only description field", async () => {
      const mockUpdatedCategory = {
        id: 1,
        name: "Electronics",
        description: "New description",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = {
        description: "New description",
      };

      categoryService.updateCategory.mockResolvedValue(mockUpdatedCategory);

      await updateCategory(req, res, next);

      expect(res.json).toHaveBeenCalledWith(mockUpdatedCategory);
    });

    it("should return 404 when category not found", async () => {
      req.params.id = "999";
      req.body = {
        name: "Updated Name",
      };

      categoryService.updateCategory.mockResolvedValue(null);

      await updateCategory(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Category not found or no fields to update",
      });
    });

    it("should return 404 when no fields provided to update", async () => {
      req.params.id = "1";
      req.body = {};

      categoryService.updateCategory.mockResolvedValue(null);

      await updateCategory(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Category not found or no fields to update",
      });
    });

    it("should handle service errors", async () => {
      req.params.id = "1";
      req.body = {
        name: "Updated Name",
      };

      const error = new Error("Database error");
      categoryService.updateCategory.mockRejectedValue(error);

      await updateCategory(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("deleteCategory", () => {
    it("should delete category successfully", async () => {
      const mockDeletedCategory = {
        id: 1,
        name: "Electronics",
        description: "Electronic items",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";

      categoryService.deleteCategory.mockResolvedValue(mockDeletedCategory);

      await deleteCategory(req, res, next);

      expect(categoryService.deleteCategory).toHaveBeenCalledWith("1");
      expect(res.json).toHaveBeenCalledWith({
        message: "Category deleted",
        category: mockDeletedCategory,
      });
    });

    it("should return 404 when category not found", async () => {
      req.params.id = "999";

      categoryService.deleteCategory.mockResolvedValue(null);

      await deleteCategory(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Category not found",
      });
    });

    it("should handle delete of non-existent ID", async () => {
      req.params.id = "12345";

      categoryService.deleteCategory.mockResolvedValue(null);

      await deleteCategory(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it("should handle foreign key constraint errors", async () => {
      req.params.id = "1";

      const error = new Error("Cannot delete category with associated products");
      error.statusCode = 409;
      categoryService.deleteCategory.mockRejectedValue(error);

      await deleteCategory(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it("should handle service errors", async () => {
      req.params.id = "1";

      const error = new Error("Database error");
      categoryService.deleteCategory.mockRejectedValue(error);

      await deleteCategory(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("Integration scenarios", () => {
    it("should handle CRUD operations in sequence", async () => {
      // Create
      const newCategory = {
        id: 100,
        name: "New Category",
        description: "A new category",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.body = {
        name: "New Category",
        description: "A new category",
      };

      categoryService.createCategory.mockResolvedValue(newCategory);
      await createCategory(req, res, next);
      expect(res.status).toHaveBeenCalledWith(201);

      // Read
      jest.clearAllMocks();
      req.params.id = "100";
      categoryService.getCategoryById.mockResolvedValue(newCategory);
      await getCategoryById(req, res, next);
      expect(res.json).toHaveBeenCalledWith(newCategory);

      // Update
      jest.clearAllMocks();
      const updatedCategory = { ...newCategory, name: "Updated Name" };
      req.params.id = "100";
      req.body = { name: "Updated Name" };
      categoryService.updateCategory.mockResolvedValue(updatedCategory);
      await updateCategory(req, res, next);
      expect(res.json).toHaveBeenCalledWith(updatedCategory);

      // Delete
      jest.clearAllMocks();
      req.params.id = "100";
      categoryService.deleteCategory.mockResolvedValue(newCategory);
      await deleteCategory(req, res, next);
      expect(res.json).toHaveBeenCalledWith({
        message: "Category deleted",
        category: newCategory,
      });
    });

    it("should handle multiple categories in list", async () => {
      const categories = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        name: `Category ${i + 1}`,
        description: `Description ${i + 1}`,
        created_at: new Date(),
        updated_at: new Date(),
      }));

      categoryService.getAllCategories.mockResolvedValue(categories);

      await getAllCategories(req, res, next);

      expect(res.json).toHaveBeenCalledWith(categories);
      expect(res.json).toHaveBeenCalledWith(expect.arrayContaining(categories));
    });
  });
});
