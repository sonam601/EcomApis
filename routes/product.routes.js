import express from "express";
import { createProduct, deleteProduct, filterProducts, getAllProducts, getLowStockProducts, getProductById, searchProducts, updateProduct, updateStock } from "../controllers/product.controller.js";

const router = express.Router();

router.get('/', getAllProducts);
router.get('/search', searchProducts);
router.get('/filter', filterProducts);
router.get('/low-stock', getLowStockProducts);
router.get('/:id', getProductById);
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.patch('/:id/stock', updateStock);
router.delete('/:id', deleteProduct);

export default router;