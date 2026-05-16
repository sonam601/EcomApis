import express from "express";
import { createCategory, deleteCategory, getAllCategories, getCategoryById, getProductsByCategoryId, updateCategory } from "../controllers/category.controller.js";
const router = express.Router();

// Customer-facing
router.get('/', getAllCategories);
router.get('/:id', getCategoryById);
router.get('/:id/products', getProductsByCategoryId);

// Admin-facing
router.post('/', createCategory);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);

export default router;
