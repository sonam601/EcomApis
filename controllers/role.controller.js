import { asyncHandler } from "../middlewares/errorHandler.js";
import { roleService } from "../services/index.service.js";

export const getAllRoles = asyncHandler(async(req, res) =>{
    const roles = await roleService.getAllRoles();
    res.json(roles);
});

export const getRoleById = asyncHandler(async(req, res) => {
    const role = await roleService.getRoleById(req.params.id);
    if (!role) return res.status(404).json({ message: 'Role not found' });
    res.json(role);
});

export const createRole = asyncHandler(async(req, res) => {
    const role = await roleService.createRole(req.body);
    res.status(201).json(role);
});

export const updateRole = asyncHandler(async(req, res) =>{
    const role = await roleService.updateRole(req.params.id, req.body);
    if (!role) return res.status(404).json({ message: 'Role not found or no fields to update' });
    res.json(role);
});

export const deleteRole = asyncHandler(async(req, res) => {
    const role = await roleService.deleteRole(req.params.id);
    if (!role) return res.status(404).json({ message: 'Role not found' });
    res.json({ message: 'Role deleted', role });
});
