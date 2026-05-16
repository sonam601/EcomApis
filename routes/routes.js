import express from "express";
import roleRoutes from "./role.routes.js";
import adminRoutes from "./admin.routes.js";
import categoryRoutes from "./category.routes.js";
import customerRoutes from "./customer.routes.js";
import orderRoutes from "./order.routes.js";
import productRoutes from "./product.routes.js";

const router = express.Router();

// Store routes
router.use("/role", roleRoutes);
router.use("/admin", adminRoutes);
router.use("/category", categoryRoutes);
router.use("/customer", customerRoutes);
router.use("/order", orderRoutes);
router.use("/product", productRoutes);

export default router;
