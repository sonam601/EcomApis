import express from "express";
import { createOrder, deleteOrder, getAllOrders, getOrderById, getOrdersByCustomerId, updateOrderStatus } from "../controllers/order.controller.js";

const router = express.Router();
// Customer-facing
router.post('/', createOrder);
router.get('/:id', getOrderById);
router.get('/customer/:customerId', getOrdersByCustomerId);

// Admin-facing
router.get('/', getAllOrders);
router.put('/:id/status', updateOrderStatus);
router.delete('/:id', deleteOrder);

export default router;