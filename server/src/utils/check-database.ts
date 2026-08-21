import { prisma } from "../config/database.js";

try {
  await prisma.user.count();
  process.stdout.write("Conexión a MySQL verificada mediante Prisma Client.\n");
} catch {
  process.stderr.write("No fue posible verificar la conexión a MySQL.\n");
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
