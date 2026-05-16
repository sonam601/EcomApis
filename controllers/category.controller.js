import { asyncHandler } from "../middlewares/errorHandler.js";
import { categoryService } from "../services/index.service.js";

export const getAllCategories = asyncHandler(async(req, res) =>{
    const categories = await categoryService.getAllCategories();
    res.json(categories);
});

export const getCategoryById = asyncHandler(async(req, res) => {
    const category = await categoryService.getCategoryById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json(category);
});

export const getProductsByCategoryId = asyncHandler(async(req, res) =>{
    const products = await categoryService.getProductsByCategoryId(req.params.id);
    res.json(products);
});

export const createCategory = asyncHandler(async(req, res) => {
    const category = await categoryService.createCategory(req.body);
    res.status(201).json(category);
});

export const updateCategory = asyncHandler(async(req, res) =>{
    const category = await categoryService.updateCategory(req.params.id, req.body);
    if (!category) return res.status(404).json({ message: 'Category not found or no fields to update' });
    res.json(category);
});

export const deleteCategory = asyncHandler(async(req, res) => {
    const category = await categoryService.deleteCategory(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted', category });
});
