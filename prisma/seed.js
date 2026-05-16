import prisma from '../configs/prisma.js';
import { hashPassword } from '../utils/auth.utils.js';

async function main() {
  const adminRole = await prisma.role.upsert({
    where: { role: "admin" },
    update: {},
    create: {
      role: "admin",
      permissions: ["all"],
    },
  });

  const hashedPassword = await hashPassword("admin123");

  await prisma.admin.upsert({
    where: { email: "admin@gmail.in" },
    update: {},
    create: {
      email: "admin@gmail.in",
      password: hashedPassword,
      first_name: "Admin",
      last_name: "User",
      role_id: adminRole.id,
    },
  });

  console.log("✅ Seed completed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });