import express from "express";
import {
  registerAdmin,
  adminLogin,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  changePassword,
  getProfile,
  updateProfile,
  getAdmins,
  getAllCustomers,
} from "../controllers/admin.controller.js";
import {
  authenticateToken,
  requireActiveUser,
} from "../middlewares/auth.middleware.js";

const router = express.Router();

// Public routes (no authentication required)
router.post("/register", registerAdmin);
router.post("/login", adminLogin);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/refresh-token", refreshToken);

// Protected routes (authentication required)
router.post("/logout", authenticateToken, requireActiveUser, logout);
router.post(
  "/change-password",
  authenticateToken,
  requireActiveUser,
  changePassword
);
router.get("/profile", authenticateToken, requireActiveUser, getProfile);
router.put("/profile", authenticateToken, requireActiveUser, updateProfile);
router.get("/admins", authenticateToken, requireActiveUser, getAdmins);
router.get("/customers", authenticateToken, requireActiveUser, getAllCustomers);


export default router;
