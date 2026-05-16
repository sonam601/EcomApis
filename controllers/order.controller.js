import { asyncHandler } from '../middlewares/errorHandler.js';
import { orderService } from '../services/index.service.js';
import { serializeBigInt } from '../utils/auth.utils.js';

export const createOrder = asyncHandler(async (req, res) => {
    const { customer_id, items } = req.body;
    if (!customer_id || !items || !items.length) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    if (!items.every(item => item.product_id && item.quantity)) {
        return res.status(400).json({ error: 'Invalid items format' });
    }
    const order = await orderService.createOrder(customer_id, items);
    const serializedOrder = serializeBigInt(order);
    res.status(201).json(serializedOrder);
});

export const getAllOrders = asyncHandler(async (req, res) => {
    const orders = await orderService.getAllOrders();
    if (!orders || !orders.length) return res.status(404).json({ message: 'No orders found' });
    const serializedOrders = orders.map(serializeBigInt);
    res.json(serializedOrders);
});

export const getOrderById = asyncHandler(async (req, res) => {
    const order = await orderService.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const serializedOrder = serializeBigInt(order);
    res.json(serializedOrder);
});

export const getOrdersByCustomerId = asyncHandler(async (req, res) => {
    const orders = await orderService.getOrdersByCustomerId(req.params.customerId);
    if (!orders || !orders.length) return res.status(404).json({ message: 'No orders found for this customer' });
    const serializedOrders = orders.map(serializeBigInt);
    res.json(serializedOrders);
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: 'Status is required' });

    const order = await orderService.updateOrderStatus(req.params.id, status);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const serializedOrder = serializeBigInt(order);
    res.json({ message: 'Order status updated', order: serializedOrder });
});

export const deleteOrder = asyncHandler(async (req, res) => {
    const order = await orderService.deleteOrder(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const serializedOrder = serializeBigInt(order);
    res.json({ message: 'Order deleted', order: serializedOrder });
});

