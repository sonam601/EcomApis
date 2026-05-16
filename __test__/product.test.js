import { jest } from '@jest/globals';
import {
  getAllProducts,
  getProductById,
  searchProducts,
  filterProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
  getLowStockProducts,
} from "../controllers/product.controller.js";
import { productService } from "../services/index.service.js";

// Mock the service
jest.mock("../services/index.service.js", () => ({
  productService: {
    getAllProducts: jest.fn(),
    getProductById: jest.fn(),
    searchProducts: jest.fn(),
    filterProducts: jest.fn(),
    createProduct: jest.fn(),
    updateProduct: jest.fn(),
    deleteProduct: jest.fn(),
    updateStock: jest.fn(),
    getLowStockProducts: jest.fn(),
  },
}));

describe("Product Controller", () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      query: {},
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

  describe("getAllProducts", () => {
    it("should get all products with default pagination", async () => {
      const mockProducts = [
        {
          id: 1,
          name: "Laptop",
          description: "High performance laptop",
          price: 999.99,
          stock: 50,
          category_id: 1,
          image_url: "http://example.com/laptop.jpg",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 2,
          name: "Mouse",
          description: "Wireless mouse",
          price: 29.99,
          stock: 100,
          category_id: 1,
          image_url: "http://example.com/mouse.jpg",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.query = {};

      productService.getAllProducts.mockResolvedValue(mockProducts);

      await getAllProducts(req, res, next);

      expect(productService.getAllProducts).toHaveBeenCalledWith(10, 0);
      expect(res.json).toHaveBeenCalledWith(mockProducts);
    });

    it("should get all products with custom pagination", async () => {
      const mockProducts = [];

      req.query = { limit: 20, offset: 40 };

      productService.getAllProducts.mockResolvedValue(mockProducts);

      await getAllProducts(req, res, next);

      expect(productService.getAllProducts).toHaveBeenCalledWith(20, 40);
      expect(res.json).toHaveBeenCalledWith(mockProducts);
    });

    it("should handle zero limit correctly", async () => {
      const mockProducts = [];

      req.query = { limit: 0, offset: 0 };

      productService.getAllProducts.mockResolvedValue(mockProducts);

      await getAllProducts(req, res, next);

      expect(productService.getAllProducts).toHaveBeenCalledWith(0, 0);
    });

    it("should return empty array when no products exist", async () => {
      req.query = {};

      productService.getAllProducts.mockResolvedValue([]);

      await getAllProducts(req, res, next);

      expect(res.json).toHaveBeenCalledWith([]);
    });

    it("should handle service errors", async () => {
      req.query = {};

      const error = new Error("Database error");
      productService.getAllProducts.mockRejectedValue(error);

      await getAllProducts(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("getProductById", () => {
    it("should get product by ID successfully", async () => {
      const mockProduct = {
        id: 1,
        name: "Laptop",
        description: "High performance laptop",
        price: 999.99,
        stock: 50,
        category_id: 1,
        image_url: "http://example.com/laptop.jpg",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";

      productService.getProductById.mockResolvedValue(mockProduct);

      await getProductById(req, res, next);

      expect(productService.getProductById).toHaveBeenCalledWith("1");
      expect(res.json).toHaveBeenCalledWith(mockProduct);
    });

    it("should return 404 when product not found", async () => {
      req.params.id = "999";

      productService.getProductById.mockResolvedValue(null);

      await getProductById(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Product not found",
      });
    });

    it("should handle string ID conversion", async () => {
      const mockProduct = {
        id: 123,
        name: "Keyboard",
        description: "Mechanical keyboard",
        price: 149.99,
        stock: 30,
        category_id: 1,
        image_url: "http://example.com/keyboard.jpg",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "123";

      productService.getProductById.mockResolvedValue(mockProduct);

      await getProductById(req, res, next);

      expect(productService.getProductById).toHaveBeenCalledWith("123");
      expect(res.json).toHaveBeenCalledWith(mockProduct);
    });

    it("should handle service errors", async () => {
      req.params.id = "1";

      const error = new Error("Database error");
      productService.getProductById.mockRejectedValue(error);

      await getProductById(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("searchProducts", () => {
    it("should search products by keyword successfully", async () => {
      const mockProducts = [
        {
          id: 1,
          name: "Laptop Pro",
          description: "High performance laptop",
          price: 999.99,
          stock: 50,
          category_id: 1,
          image_url: "http://example.com/laptop.jpg",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 2,
          name: "Laptop Stand",
          description: "Adjustable laptop stand",
          price: 49.99,
          stock: 100,
          category_id: 1,
          image_url: "http://example.com/stand.jpg",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.query = { q: "laptop" };

      productService.searchProducts.mockResolvedValue(mockProducts);

      await searchProducts(req, res, next);

      expect(productService.searchProducts).toHaveBeenCalledWith("laptop");
      expect(res.json).toHaveBeenCalledWith(mockProducts);
    });

    it("should return empty array when no search results", async () => {
      req.query = { q: "nonexistent" };

      productService.searchProducts.mockResolvedValue([]);

      await searchProducts(req, res, next);

      expect(res.json).toHaveBeenCalledWith([]);
    });

    it("should handle case-insensitive search", async () => {
      const mockProducts = [
        {
          id: 1,
          name: "LAPTOP",
          description: "High performance laptop",
          price: 999.99,
          stock: 50,
          category_id: 1,
          image_url: "http://example.com/laptop.jpg",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.query = { q: "laptop" };

      productService.searchProducts.mockResolvedValue(mockProducts);

      await searchProducts(req, res, next);

      expect(productService.searchProducts).toHaveBeenCalledWith("laptop");
    });

    it("should search by description", async () => {
      const mockProducts = [
        {
          id: 1,
          name: "Laptop",
          description: "Premium high performance device",
          price: 999.99,
          stock: 50,
          category_id: 1,
          image_url: "http://example.com/laptop.jpg",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.query = { q: "premium" };

      productService.searchProducts.mockResolvedValue(mockProducts);

      await searchProducts(req, res, next);

      expect(productService.searchProducts).toHaveBeenCalledWith("premium");
    });

    it("should handle service errors", async () => {
      req.query = { q: "test" };

      const error = new Error("Search error");
      productService.searchProducts.mockRejectedValue(error);

      await searchProducts(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("filterProducts", () => {
    it("should filter by category_id", async () => {
      const mockProducts = [
        {
          id: 1,
          name: "Laptop",
          price: 999.99,
          stock: 50,
          category_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.query = { category_id: "1" };

      productService.filterProducts.mockResolvedValue(mockProducts);

      await filterProducts(req, res, next);

      expect(productService.filterProducts).toHaveBeenCalledWith(req.query);
      expect(res.json).toHaveBeenCalledWith(mockProducts);
    });

    it("should filter by price range", async () => {
      const mockProducts = [
        {
          id: 1,
          name: "Mouse",
          price: 29.99,
          stock: 100,
          category_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.query = { min_price: 20, max_price: 50 };

      productService.filterProducts.mockResolvedValue(mockProducts);

      await filterProducts(req, res, next);

      expect(productService.filterProducts).toHaveBeenCalledWith(req.query);
      expect(res.json).toHaveBeenCalledWith(mockProducts);
    });

    it("should filter by in_stock status", async () => {
      const mockProducts = [
        {
          id: 1,
          name: "Laptop",
          price: 999.99,
          stock: 50,
          category_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 2,
          name: "Mouse",
          price: 29.99,
          stock: 100,
          category_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.query = { in_stock: true };

      productService.filterProducts.mockResolvedValue(mockProducts);

      await filterProducts(req, res, next);

      expect(productService.filterProducts).toHaveBeenCalledWith(req.query);
    });

    it("should apply multiple filters", async () => {
      const mockProducts = [
        {
          id: 1,
          name: "Laptop",
          price: 999.99,
          stock: 50,
          category_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.query = { category_id: "1", min_price: 500, max_price: 1500, in_stock: true };

      productService.filterProducts.mockResolvedValue(mockProducts);

      await filterProducts(req, res, next);

      expect(productService.filterProducts).toHaveBeenCalledWith(req.query);
    });

    it("should return empty array when no filters match", async () => {
      req.query = { category_id: "999" };

      productService.filterProducts.mockResolvedValue([]);

      await filterProducts(req, res, next);

      expect(res.json).toHaveBeenCalledWith([]);
    });

    it("should handle service errors", async () => {
      req.query = { category_id: "1" };

      const error = new Error("Filter error");
      productService.filterProducts.mockRejectedValue(error);

      await filterProducts(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("createProduct", () => {
    it("should create product successfully", async () => {
      const mockProduct = {
        id: 10,
        name: "Monitor",
        description: "4K Monitor",
        price: 499.99,
        stock: 25,
        category_id: 1,
        image_url: "http://example.com/monitor.jpg",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.body = {
        name: "Monitor",
        description: "4K Monitor",
        price: 499.99,
        stock: 25,
        category_id: 1,
        image_url: "http://example.com/monitor.jpg",
      };

      productService.createProduct.mockResolvedValue(mockProduct);

      await createProduct(req, res, next);

      expect(productService.createProduct).toHaveBeenCalledWith(req.body);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockProduct);
    });

    it("should create product with all fields", async () => {
      const mockProduct = {
        id: 11,
        name: "Headphones",
        description: "Wireless headphones",
        price: 199.99,
        stock: 75,
        category_id: 1,
        image_url: "http://example.com/headphones.jpg",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.body = {
        name: "Headphones",
        description: "Wireless headphones",
        price: 199.99,
        stock: 75,
        category_id: 1,
        image_url: "http://example.com/headphones.jpg",
      };

      productService.createProduct.mockResolvedValue(mockProduct);

      await createProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
    });

    it("should handle zero stock", async () => {
      const mockProduct = {
        id: 12,
        name: "Out of Stock Item",
        description: "Currently unavailable",
        price: 99.99,
        stock: 0,
        category_id: 1,
        image_url: "http://example.com/item.jpg",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.body = {
        name: "Out of Stock Item",
        description: "Currently unavailable",
        price: 99.99,
        stock: 0,
        category_id: 1,
        image_url: "http://example.com/item.jpg",
      };

      productService.createProduct.mockResolvedValue(mockProduct);

      await createProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
    });

    it("should handle high price values", async () => {
      const mockProduct = {
        id: 13,
        name: "Premium TV",
        description: "Ultra HD Premium TV",
        price: 9999.99,
        stock: 5,
        category_id: 1,
        image_url: "http://example.com/tv.jpg",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.body = {
        name: "Premium TV",
        description: "Ultra HD Premium TV",
        price: 9999.99,
        stock: 5,
        category_id: 1,
        image_url: "http://example.com/tv.jpg",
      };

      productService.createProduct.mockResolvedValue(mockProduct);

      await createProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
    });

    it("should handle service errors", async () => {
      req.body = {
        name: "Test Product",
        price: 99.99,
        stock: 10,
        category_id: 1,
      };

      const error = new Error("Database error");
      productService.createProduct.mockRejectedValue(error);

      await createProduct(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("updateProduct", () => {
    it("should update product successfully", async () => {
      const mockUpdatedProduct = {
        id: 1,
        name: "Laptop Pro Max",
        description: "Updated high performance laptop",
        price: 1299.99,
        stock: 50,
        category_id: 1,
        image_url: "http://example.com/laptop.jpg",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = {
        name: "Laptop Pro Max",
        description: "Updated high performance laptop",
        price: 1299.99,
      };

      productService.updateProduct.mockResolvedValue(mockUpdatedProduct);

      await updateProduct(req, res, next);

      expect(productService.updateProduct).toHaveBeenCalledWith("1", req.body);
      expect(res.json).toHaveBeenCalledWith(mockUpdatedProduct);
    });

    it("should update only name", async () => {
      const mockUpdatedProduct = {
        id: 1,
        name: "New Name",
        description: "High performance laptop",
        price: 999.99,
        stock: 50,
        category_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = { name: "New Name" };

      productService.updateProduct.mockResolvedValue(mockUpdatedProduct);

      await updateProduct(req, res, next);

      expect(res.json).toHaveBeenCalledWith(mockUpdatedProduct);
    });

    it("should update only price", async () => {
      const mockUpdatedProduct = {
        id: 1,
        name: "Laptop",
        description: "High performance laptop",
        price: 1199.99,
        stock: 50,
        category_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = { price: 1199.99 };

      productService.updateProduct.mockResolvedValue(mockUpdatedProduct);

      await updateProduct(req, res, next);

      expect(res.json).toHaveBeenCalledWith(mockUpdatedProduct);
    });

    it("should return 404 when product not found", async () => {
      req.params.id = "999";
      req.body = { name: "Updated" };

      productService.updateProduct.mockResolvedValue(null);

      await updateProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Product not found or no fields to update",
      });
    });

    it("should return 404 when no fields provided", async () => {
      req.params.id = "1";
      req.body = {};

      productService.updateProduct.mockResolvedValue(null);

      await updateProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it("should handle service errors", async () => {
      req.params.id = "1";
      req.body = { name: "Updated" };

      const error = new Error("Database error");
      productService.updateProduct.mockRejectedValue(error);

      await updateProduct(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("deleteProduct", () => {
    it("should delete product successfully", async () => {
      const mockDeletedProduct = {
        id: 10,
        name: "Monitor",
        description: "4K Monitor",
        price: 499.99,
        stock: 25,
        category_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "10";

      productService.deleteProduct.mockResolvedValue(mockDeletedProduct);

      await deleteProduct(req, res, next);

      expect(productService.deleteProduct).toHaveBeenCalledWith("10");
      expect(res.json).toHaveBeenCalledWith({
        message: "Product deleted",
        product: mockDeletedProduct,
      });
    });

    it("should return 404 when product not found", async () => {
      req.params.id = "999";

      productService.deleteProduct.mockResolvedValue(null);

      await deleteProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Product not found",
      });
    });

    it("should handle non-existent product ID", async () => {
      req.params.id = "12345";

      productService.deleteProduct.mockResolvedValue(null);

      await deleteProduct(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it("should handle service errors", async () => {
      req.params.id = "1";

      const error = new Error("Database error");
      productService.deleteProduct.mockRejectedValue(error);

      await deleteProduct(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("updateStock", () => {
    it("should update stock successfully", async () => {
      const mockUpdatedProduct = {
        id: 1,
        name: "Laptop",
        description: "High performance laptop",
        price: 999.99,
        stock: 75,
        category_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = { stock: 75 };

      productService.updateStock.mockResolvedValue(mockUpdatedProduct);

      await updateStock(req, res, next);

      expect(productService.updateStock).toHaveBeenCalledWith("1", 75);
      expect(res.json).toHaveBeenCalledWith(mockUpdatedProduct);
    });

    it("should update to zero stock", async () => {
      const mockUpdatedProduct = {
        id: 1,
        name: "Laptop",
        description: "High performance laptop",
        price: 999.99,
        stock: 0,
        category_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = { stock: 0 };

      productService.updateStock.mockResolvedValue(mockUpdatedProduct);

      await updateStock(req, res, next);

      expect(productService.updateStock).toHaveBeenCalledWith("1", 0);
    });

    it("should update to high stock value", async () => {
      const mockUpdatedProduct = {
        id: 1,
        name: "Laptop",
        description: "High performance laptop",
        price: 999.99,
        stock: 10000,
        category_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = { stock: 10000 };

      productService.updateStock.mockResolvedValue(mockUpdatedProduct);

      await updateStock(req, res, next);

      expect(productService.updateStock).toHaveBeenCalledWith("1", 10000);
    });

    it("should handle service errors", async () => {
      req.params.id = "1";
      req.body = { stock: 50 };

      const error = new Error("Database error");
      productService.updateStock.mockRejectedValue(error);

      await updateStock(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("getLowStockProducts", () => {
    it("should get low stock products with default threshold", async () => {
      const mockProducts = [
        {
          id: 1,
          name: "Rare Item",
          price: 99.99,
          stock: 2,
          category_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: 2,
          name: "Limited Edition",
          price: 199.99,
          stock: 5,
          category_id: 2,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.query = {};

      productService.getLowStockProducts.mockResolvedValue(mockProducts);

      await getLowStockProducts(req, res, next);

      expect(productService.getLowStockProducts).toHaveBeenCalledWith(5);
      expect(res.json).toHaveBeenCalledWith(mockProducts);
    });

    it("should get low stock products with custom threshold", async () => {
      const mockProducts = [
        {
          id: 1,
          name: "Item",
          price: 99.99,
          stock: 10,
          category_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.query = { threshold: 10 };

      productService.getLowStockProducts.mockResolvedValue(mockProducts);

      await getLowStockProducts(req, res, next);

      expect(productService.getLowStockProducts).toHaveBeenCalledWith(10);
    });

    it("should return empty array when no low stock products", async () => {
      req.query = { threshold: 5 };

      productService.getLowStockProducts.mockResolvedValue([]);

      await getLowStockProducts(req, res, next);

      expect(res.json).toHaveBeenCalledWith([]);
    });

    it("should handle high threshold value", async () => {
      const mockProducts = [
        {
          id: 1,
          name: "Item 1",
          price: 99.99,
          stock: 100,
          category_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.query = { threshold: 500 };

      productService.getLowStockProducts.mockResolvedValue(mockProducts);

      await getLowStockProducts(req, res, next);

      expect(productService.getLowStockProducts).toHaveBeenCalledWith(500);
    });

    it("should handle service errors", async () => {
      req.query = { threshold: 5 };

      const error = new Error("Database error");
      productService.getLowStockProducts.mockRejectedValue(error);

      await getLowStockProducts(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("Integration scenarios", () => {
    it("should handle complete product lifecycle", async () => {
      // Create
      const newProduct = {
        id: 100,
        name: "New Product",
        description: "Test product",
        price: 99.99,
        stock: 50,
        category_id: 1,
        image_url: "http://example.com/product.jpg",
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.body = {
        name: "New Product",
        description: "Test product",
        price: 99.99,
        stock: 50,
        category_id: 1,
        image_url: "http://example.com/product.jpg",
      };

      productService.createProduct.mockResolvedValue(newProduct);
      await createProduct(req, res, next);
      expect(res.status).toHaveBeenCalledWith(201);

      // Read
      jest.clearAllMocks();
      req.params.id = "100";
      productService.getProductById.mockResolvedValue(newProduct);
      await getProductById(req, res, next);
      expect(res.json).toHaveBeenCalledWith(newProduct);

      // Update
      jest.clearAllMocks();
      const updatedProduct = { ...newProduct, price: 129.99 };
      req.params.id = "100";
      req.body = { price: 129.99 };
      productService.updateProduct.mockResolvedValue(updatedProduct);
      await updateProduct(req, res, next);
      expect(res.json).toHaveBeenCalledWith(updatedProduct);

      // Update Stock
      jest.clearAllMocks();
      const lowStockProduct = { ...updatedProduct, stock: 3 };
      req.params.id = "100";
      req.body = { stock: 3 };
      productService.updateStock.mockResolvedValue(lowStockProduct);
      await updateStock(req, res, next);

      // Delete
      jest.clearAllMocks();
      req.params.id = "100";
      productService.deleteProduct.mockResolvedValue(newProduct);
      await deleteProduct(req, res, next);
      expect(res.json).toHaveBeenCalledWith({
        message: "Product deleted",
        product: newProduct,
      });
    });

    it("should handle search and filter operations", async () => {
      // Search
      const searchResults = [
        {
          id: 1,
          name: "Laptop",
          price: 999.99,
          stock: 50,
          category_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.query = { q: "laptop" };
      productService.searchProducts.mockResolvedValue(searchResults);
      await searchProducts(req, res, next);
      expect(res.json).toHaveBeenCalledWith(searchResults);

      // Filter
      jest.clearAllMocks();
      req.query = { category_id: "1", in_stock: true };
      productService.filterProducts.mockResolvedValue(searchResults);
      await filterProducts(req, res, next);
      expect(res.json).toHaveBeenCalledWith(searchResults);
    });

    it("should handle pagination with multiple products", async () => {
      const products = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        name: `Product ${i + 1}`,
        price: 99.99 + i * 10,
        stock: 50 + i * 5,
        category_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
      }));

      req.query = { limit: 10, offset: 0 };
      productService.getAllProducts.mockResolvedValue(products);
      await getAllProducts(req, res, next);
      expect(res.json).toHaveBeenCalledWith(products);
    });

    it("should handle inventory management workflow", async () => {
      // Get low stock products
      const lowStockProducts = [
        {
          id: 1,
          name: "Running Low",
          price: 99.99,
          stock: 3,
          category_id: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      req.query = { threshold: 5 };
      productService.getLowStockProducts.mockResolvedValue(lowStockProducts);
      await getLowStockProducts(req, res, next);

      // Restock
      jest.clearAllMocks();
      const restockedProduct = { ...lowStockProducts[0], stock: 100 };
      req.params.id = "1";
      req.body = { stock: 100 };
      productService.updateStock.mockResolvedValue(restockedProduct);
      await updateStock(req, res, next);
      expect(productService.updateStock).toHaveBeenCalledWith("1", 100);
    });
  });
});
