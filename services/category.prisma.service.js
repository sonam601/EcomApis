import prisma from "../configs/prisma.js";
import { asyncFunctionHandler } from "../middlewares/errorHandler.js";


export const categoryService = {
  // Get all categories
  getAllCategories: asyncFunctionHandler(async () => {
    return await prisma.category.findMany({
      orderBy: { name: 'asc' }
    });
  }),

  // Get category by ID
  getCategoryById: asyncFunctionHandler(async (id) => {
    return await prisma.category.findUnique({
      where: { id: Number(id) }
    });
  }),

  // Get products in a category
  getProductsByCategoryId: asyncFunctionHandler(async (categoryId) => {
    return await prisma.product.findMany({
      where: { category_id: Number(categoryId) } // or categoryId if you map in schema
    });
  }),

  // Create category
  createCategory: asyncFunctionHandler(async ({ name, description }) => {
    return await prisma.category.create({
      data: {
        name,
        description
      }
    });
  }),

  // Update category
  updateCategory: asyncFunctionHandler(async (id, fields) => {
    if (!Object.keys(fields).length) return null;

    return await prisma.category.update({
      where: { id: Number(id) },
      data: fields
    });
  }),

  // Delete category
  deleteCategory: asyncFunctionHandler(async (id) => {
    return await prisma.category.delete({
      where: { id: Number(id) }
    });
  }),
};

