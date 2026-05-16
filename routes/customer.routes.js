import express from "express";
import {
  authenticateToken,
  requireActiveUser,
} from "../middlewares/auth.middleware.js";
import { customerChangePassword, customerForgotPassword, customerGetProfile, customerLogin, customerLogout, customerRefreshToken, customerResetPassword, customerUpdateProfile, registerCustomer } from "../controllers/customer.controller.js";

const router = express.Router();

// Public routes (no authentication required)
router.post("/register", registerCustomer);
router.post("/login", customerLogin);
router.post("/forgot-password", customerForgotPassword);
router.post("/reset-password", customerResetPassword);
router.post("/refresh-token", customerRefreshToken);

// Protected routes (authentication required)
router.post("/logout", authenticateToken, requireActiveUser, customerLogout);
router.post(
  "/change-password",
  authenticateToken,
  requireActiveUser,
    customerChangePassword
);
router.get("/profile", authenticateToken, requireActiveUser, customerGetProfile);
router.put("/profile", authenticateToken, requireActiveUser, customerUpdateProfile);

export default router;
