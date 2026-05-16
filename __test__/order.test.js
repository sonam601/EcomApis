import { jest } from '@jest/globals';
import {
  createOrder,
  getAllOrders,
  getOrderById,
  getOrdersByCustomerId,
  updateOrderStatus,
  deleteOrder,
} from "../controllers/order.controller.js";
import { orderService } from "../services/index.service.js";

// Mock the service
jest.mock("../services/index.service.js", () => ({
  orderService: {
    createOrder: jest.fn(),
    getAllOrders: jest.fn(),
    getOrderById: jest.fn(),
    getOrdersByCustomerId: jest.fn(),
    updateOrderStatus: jest.fn(),
    deleteOrder: jest.fn(),
  },
}));

describe("Order Controller", () => {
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

  describe("createOrder", () => {
    it("should create order successfully with valid data", async () => {
      const mockOrder = {
        id: 1,
        customer_id: 1,
        status: "pending",
        total_amount: 1029.97,
        created_at: new Date(),
        updated_at: new Date(),
        orderItems: [
          {
            id: 1,
            order_id: 1,
            product_id: 1,
            quantity: 1,
            price_at_order: 999.99,
            product: { id: 1, name: "Laptop", price: 999.99 },
          },
          {
            id: 2,
            order_id: 1,
            product_id: 2,
            quantity: 1,
            price_at_order: 29.99,
            product: { id: 2, name: "Mouse", price: 29.99 },
          },
        ],
        customer: { id: 1, email: "customer@test.com" },
      };

      req.body = {
        customer_id: 1,
        items: [
          { product_id: 1, quantity: 1 },
          { product_id: 2, quantity: 1 },
        ],
      };

      orderService.createOrder.mockResolvedValue(mockOrder);

      await createOrder(req, res, next);

      expect(orderService.createOrder).toHaveBeenCalledWith(1, req.body.items);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalled();
    });

    it("should update status to pending", async () => {
      const mockUpdatedOrder = {
        id: 1,
        customer_id: 1,
        status: "pending",
        total_amount: 1029.97,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = { status: "pending" };

      orderService.updateOrderStatus.mockResolvedValue(mockUpdatedOrder);

      await updateOrderStatus(req, res, next);

      expect(orderService.updateOrderStatus).toHaveBeenCalledWith("1", "pending");
    });

    it("should update status to processing", async () => {
      const mockUpdatedOrder = {
        id: 1,
        customer_id: 1,
        status: "processing",
        total_amount: 1029.97,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = { status: "processing" };

      orderService.updateOrderStatus.mockResolvedValue(mockUpdatedOrder);

      await updateOrderStatus(req, res, next);

      expect(orderService.updateOrderStatus).toHaveBeenCalledWith("1", "processing");
    });

    it("should update status to shipped", async () => {
      const mockUpdatedOrder = {
        id: 1,
        customer_id: 1,
        status: "shipped",
        total_amount: 1029.97,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = { status: "shipped" };

      orderService.updateOrderStatus.mockResolvedValue(mockUpdatedOrder);

      await updateOrderStatus(req, res, next);

      expect(orderService.updateOrderStatus).toHaveBeenCalledWith("1", "shipped");
    });

    it("should update status to cancelled", async () => {
      const mockUpdatedOrder = {
        id: 1,
        customer_id: 1,
        status: "cancelled",
        total_amount: 1029.97,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";
      req.body = { status: "cancelled" };

      orderService.updateOrderStatus.mockResolvedValue(mockUpdatedOrder);

      await updateOrderStatus(req, res, next);

      expect(orderService.updateOrderStatus).toHaveBeenCalledWith("1", "cancelled");
    });

    it("should fail when status is missing", async () => {
      req.params.id = "1";
      req.body = {};

      await updateOrderStatus(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: "Status is required" });
    });

    it("should return 404 when order not found", async () => {
      req.params.id = "999";
      req.body = { status: "completed" };

      orderService.updateOrderStatus.mockResolvedValue(null);

      await updateOrderStatus(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Order not found" });
    });

    it("should handle service errors", async () => {
      req.params.id = "1";
      req.body = { status: "completed" };

      const error = new Error("Database error");
      orderService.updateOrderStatus.mockRejectedValue(error);

      await updateOrderStatus(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("deleteOrder", () => {
    it("should delete order successfully", async () => {
      const mockDeletedOrder = {
        id: 1,
        customer_id: 1,
        status: "pending",
        total_amount: 1029.97,
        created_at: new Date(),
        updated_at: new Date(),
      };

      req.params.id = "1";

      orderService.deleteOrder.mockResolvedValue(mockDeletedOrder);

      await deleteOrder(req, res, next);

      expect(orderService.deleteOrder).toHaveBeenCalledWith("1");
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Order deleted",
        })
      );
    });

    it("should return 404 when order not found", async () => {
      req.params.id = "999";

      orderService.deleteOrder.mockResolvedValue(null);

      await deleteOrder(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Order not found" });
    });

    it("should handle non-existent order ID", async () => {
      req.params.id = "12345";

      orderService.deleteOrder.mockResolvedValue(null);

      await deleteOrder(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it("should handle service errors", async () => {
      req.params.id = "1";

      const error = new Error("Database error");
      orderService.deleteOrder.mockRejectedValue(error);

      await deleteOrder(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe("Integration scenarios", () => {
    it("should handle complete order lifecycle", async () => {
      // Create Order
      const newOrder = {
        id: 1,
        customer_id: 1,
        status: "pending",
        total_amount: 1029.97,
        created_at: new Date(),
        updated_at: new Date(),
        orderItems: [
          {
            id: 1,
            order_id: 1,
            product_id: 1,
            quantity: 1,
            price_at_order: 999.99,
            product: { id: 1, name: "Laptop" },
          },
        ],
        customer: { id: 1, email: "customer@test.com" },
      };

      req.body = {
        customer_id: 1,
        items: [{ product_id: 1, quantity: 1 }],
      };

      orderService.createOrder.mockResolvedValue(newOrder);
      await createOrder(req, res, next);
      expect(res.status).toHaveBeenCalledWith(201);

      // Get Order
      jest.clearAllMocks();
      req.params.id = "1";
      orderService.getOrderById.mockResolvedValue(newOrder);
      await getOrderById(req, res, next);
      expect(res.json).toHaveBeenCalled();

      // Update Status to Processing
      jest.clearAllMocks();
      const processingOrder = { ...newOrder, status: "processing" };
      req.params.id = "1";
      req.body = { status: "processing" };
      orderService.updateOrderStatus.mockResolvedValue(processingOrder);
      await updateOrderStatus(req, res, next);
      expect(res.json).toHaveBeenCalled();

      // Update Status to Shipped
      jest.clearAllMocks();
      const shippedOrder = { ...newOrder, status: "shipped" };
      req.params.id = "1";
      req.body = { status: "shipped" };
      orderService.updateOrderStatus.mockResolvedValue(shippedOrder);
      await updateOrderStatus(req, res, next);

      // Update Status to Completed
      jest.clearAllMocks();
      const completedOrder = { ...newOrder, status: "completed" };
      req.params.id = "1";
      req.body = { status: "completed" };
      orderService.updateOrderStatus.mockResolvedValue(completedOrder);
      await updateOrderStatus(req, res, next);
    });

    it("should handle customer order history", async () => {
      // Get Customer Orders
      const customerOrders = [
        {
          id: 1,
          customer_id: 1,
          status: "completed",
          total_amount: 1029.97,
          created_at: new Date(),
          updated_at: new Date(),
          orderItems: [],
        },
        {
          id: 2,
          customer_id: 1,
          status: "processing",
          total_amount: 499.99,
          created_at: new Date(),
          updated_at: new Date(),
          orderItems: [],
        },
        {
          id: 3,
          customer_id: 1,
          status: "pending",
          total_amount: 299.99,
          created_at: new Date(),
          updated_at: new Date(),
          orderItems: [],
        },
      ];

      req.params.customerId = "1";
      orderService.getOrdersByCustomerId.mockResolvedValue(customerOrders);
      await getOrdersByCustomerId(req, res, next);
      expect(res.json).toHaveBeenCalled();
    });

    it("should handle bulk order operations", async () => {
      // Get All Orders
      const allOrders = Array.from({ length: 10 }, (_, i) => ({
        id: (i + 1),
        customer_id: (Math.floor(i / 3) + 1),
        status: ["pending", "processing", "completed"][i % 3],
        total_amount: 100 * (i + 1),
        created_at: new Date(),
        updated_at: new Date(),
        orderItems: [],
        customer: { id: Math.floor(i / 3) + 1, email: `customer${i + 1}@test.com` },
      }));

      orderService.getAllOrders.mockResolvedValue(allOrders);
      await getAllOrders(req, res, next);

      expect(orderService.getAllOrders).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalled();
      const callArgs = res.json.mock.calls[0][0];
      expect(Array.isArray(callArgs)).toBe(true);
      expect(callArgs.length).toBe(10);
    });

    it("should handle order cancellation workflow", async () => {
      // Create Order
      const newOrder = {
        id: 1,
        customer_id: 1,
        status: "pending",
        total_amount: 1029.97,
        created_at: new Date(),
        updated_at: new Date(),
        orderItems: [],
        customer: { id: 1, email: "customer@test.com" },
      };

      req.body = {
        customer_id: 1,
        items: [{ product_id: 1, quantity: 1 }],
      };

      orderService.createOrder.mockResolvedValue(newOrder);
      await createOrder(req, res, next);

      // Cancel Order
      jest.clearAllMocks();
      const cancelledOrder = { ...newOrder, status: "cancelled" };
      req.params.id = "1";
      req.body = { status: "cancelled" };
      orderService.updateOrderStatus.mockResolvedValue(cancelledOrder);
      await updateOrderStatus(req, res, next);
      expect(res.json).toHaveBeenCalled();
    });

    it("should handle order deletion", async () => {
      // Create Order
      const newOrder = {
        id: 1,
        customer_id: 1,
        status: "pending",
        total_amount: 1029.97,
        created_at: new Date(),
        updated_at: new Date(),
        orderItems: [],
      };

      req.body = {
        customer_id: 1,
        items: [{ product_id: 1, quantity: 1 }],
      };

      orderService.createOrder.mockResolvedValue(newOrder);
      await createOrder(req, res, next);

      // Delete Order
      jest.clearAllMocks();
      req.params.id = "1";
      orderService.deleteOrder.mockResolvedValue(newOrder);
      await deleteOrder(req, res, next);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Order deleted",
        })
      );
    });
  });
});
