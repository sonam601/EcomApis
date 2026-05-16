import express from "express";
import { createRole, deleteRole, getAllRoles, getRoleById, updateRole } from "../controllers/role.controller.js";
const router = express.Router();

// Customer-facing
router.get('/', getAllRoles);
router.get('/:id', getRoleById);

// Admin-facing
router.post('/', createRole);
router.put('/:id', updateRole);
router.delete('/:id', deleteRole);

export default router;
