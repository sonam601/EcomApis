import { asyncHandler } from "../middlewares/errorHandler.js";
import { productService } from "../services/index.service.js";

export const getAllProducts = asyncHandler(async(req, res) => {
    const { limit = 10, offset = 0 } = req.query;
    const products = await productService.getAllProducts(limit, offset);
    res.json(products);
});

export const getProductById = asyncHandler(async(req, res) => {
    const product = await productService.getProductById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
});

export const searchProducts = asyncHandler(async (req, res) => {
    const { q } = req.query;
    const products = await productService.searchProducts(q);
    res.json(products);
});

export const filterProducts = asyncHandler(async (req, res) => {
    const products = await productService.filterProducts(req.query);
    res.json(products);
});

export const createProduct = asyncHandler(async (req, res) => {
    const product = await productService.createProduct(req.body);
    res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req, res) => {
    const product = await productService.updateProduct(req.params.id, req.body);
    if (!product) return res.status(404).json({ message: 'Product not found or no fields to update' });
    res.json(product);
});

export const deleteProduct = asyncHandler(async (req, res) => {
    const product = await productService.deleteProduct(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted', product });
});

export const updateStock = asyncHandler(async (req, res) => {
    const { stock } = req.body;
    const product = await productService.updateStock(req.params.id, stock);
    res.json(product);
});

export const getLowStockProducts = asyncHandler(async (req, res) => {
    const { threshold = 5 } = req.query;
    const products = await productService.getLowStockProducts(threshold);
    res.json(products);
});

