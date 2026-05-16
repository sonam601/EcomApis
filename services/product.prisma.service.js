import prisma from "../configs/prisma.js";
import { asyncFunctionHandler } from "../middlewares/errorHandler.js";

export const productService = {
  // Get all products with optional pagination
  getAllProducts: asyncFunctionHandler(async (limit, offset) => {
    return await prisma.product.findMany({
      orderBy: { created_at: "desc" },
      take: limit,
      skip: offset,
    });
  }),

  // Get product by ID
  getProductById: asyncFunctionHandler(async (id) => {
    return await prisma.product.findUnique({
      where: { id: Number(id) },
    });
  }),

  // Search products
  searchProducts: asyncFunctionHandler(async (keyword) => {
    return await prisma.product.findMany({
      where: {
        OR: [
          { name: { contains: keyword } },
          { description: { contains: keyword } },
        ],
      },
    });
  }),

  // Filter products
  filterProducts: asyncFunctionHandler(async ({ category_id, min_price, max_price, in_stock }) => {
    return await prisma.product.findMany({
      where: {
        ...(category_id && {category_id: Number(category_id) }),
        ...(min_price && { price: { gte: min_price } }),
        ...(max_price && { price: { lte: max_price } }),
        ...(in_stock && { stock: { gt: 0 } }),
      },
    });
  }),

  // Create new product
  createProduct: asyncFunctionHandler(
    async ({ name, description, price, stock, category_id, image_url }) => {
      return await prisma.product.create({
        data: { name, description, price, stock, category_id, image_url },
      });
    }
  ),

  // Update product
  updateProduct: asyncFunctionHandler(async (id, fields) => {
    if (!Object.keys(fields).length) return null;
    return await prisma.product.update({
      where: { id: Number(id) },
      data: fields,
    });
  }),

  // Delete product
  deleteProduct: asyncFunctionHandler(async (id) => {
    return await prisma.product.delete({
      where: { id: Number(id) },
    });
  }),

  // Update stock
  updateStock: asyncFunctionHandler(async (id, stock) => {
    return await prisma.product.update({
      where: { id: Number(id) },
      data: { stock },
    });
  }),

  // Get low stock products
  getLowStockProducts: asyncFunctionHandler(async (threshold) => {

    return await prisma.product.findMany({
      where: { stock: { lte: Number(threshold) } },
    });
  }),
};
