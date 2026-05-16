import prisma from "../configs/prisma.js";
import { asyncFunctionHandler } from "../middlewares/errorHandler.js";

export const orderService = {
  // Create an order with items (transaction)
  createOrder: asyncFunctionHandler(async (customerId, items, status = "pending") => {
    const normalizedItems = Array.isArray(items) ? items : [items];

    return await prisma.$transaction(async (tx) => {

      // 1. Fetch all product details from DB
      const productIds = normalizedItems.map(item => item.product_id);

      const products = await tx.product.findMany({
        where: {
          id: { in: productIds }
        }
      });

      // Convert to map for quick lookup
      const productMap = new Map(products.map(p => [p.id, p]));

      // 2. Build order items + calculate total
      let totalAmount = 0;

      const orderItemsData = normalizedItems.map(item => {
        const product = productMap.get(item.product_id);

        if (!product) {
          throw new Error(`Product not found: ${item.product_id}`);
        }

        const price = product.price; // 👈 fetched from DB
        const quantity = item.quantity;

        totalAmount += price * quantity;

        return {
          product: { connect: { id: item.product_id } },
          quantity,
          price_at_order: price, // 👈 store DB price
        };
      });

      // 3. Create order
      const order = await tx.order.create({
        data: {
          status,
          total_amount: totalAmount,
          customer: { connect: { id: customerId } },
          orderItems: {
            create: orderItemsData,
          },
        },
        include: {
          orderItems: {
            include: { product: true },
          },
          customer: true,
        },
      });

      return order;
    });
  }),

  // Get all orders (admin)
  getAllOrders: asyncFunctionHandler(async () => {
    return await prisma.order.findMany({
      orderBy: { created_at: "desc" },
      include: {
        customer: true,
        orderItems: { include: { product: true } },
      },
    });
  }),

  // Get order by ID (with items)
  getOrderById: asyncFunctionHandler(async (id) => {
    return await prisma.order.findUnique({
      where: { id: Number(id) },
      include: {
        customer: true,
        orderItems: { include: { product: true } },
      },
    });
  }),

  // Get orders by customer ID
  getOrdersByCustomerId: asyncFunctionHandler(async (customerId) => {
    return await prisma.order.findMany({
      where: { customer_id: Number(customerId) },
      orderBy: { created_at: "desc" },
      include: {
        orderItems: { include: { product: true } },
      },
    });
  }),

  // Update order status
  updateOrderStatus: asyncFunctionHandler(async (id, status) => {
    return await prisma.order.update({
      where: { id: Number(id) },
      data: { status },
    });
  }),

  // Delete order
  deleteOrder: asyncFunctionHandler(async (id) => {
    return await prisma.order.delete({
      where: { id: Number(id) },
    });
  }),
};
