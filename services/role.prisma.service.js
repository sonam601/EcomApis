import prisma from "../configs/prisma.js";
import { asyncFunctionHandler } from "../middlewares/errorHandler.js";
import { serializeBigInt } from "../utils/auth.utils.js";


export const roleService = {
  // Get all roles
  getAllRoles: asyncFunctionHandler(async () => {
    const allRoles = await prisma.role.findMany({
      orderBy: { role: 'asc' }
    });
    return serializeBigInt(allRoles);
  }),

  // Get role by ID
  getRoleById: asyncFunctionHandler(async (id) => {
    const roleById = await prisma.role.findUnique({
      where: { id: Number(id) }
    });
    return serializeBigInt(roleById);
  }),

  // Create role
  createRole: asyncFunctionHandler(async ({ role, permissions }) => {
    const newRole = await prisma.role.create({
      data: {
        role,
        permissions
      }
    });
    return serializeBigInt(newRole);
  }),

  // Update role
  updateRole: asyncFunctionHandler(async (id, fields) => {
    if (!Object.keys(fields).length) return null;

    const updatedRole = await prisma.role.update({
      where: { id: Number(id) },
      data: fields
    });
    return serializeBigInt(updatedRole);
  }),

  // Delete role
  deleteRole: asyncFunctionHandler(async (id) => {
    const deletedRole = await prisma.role.delete({
      where: { id: Number(id) }
    });
    return serializeBigInt(deletedRole);
  }),
};
