import bcrypt from "bcrypt";
import { prisma } from "../config/database.js";
import type { AuthUser } from "../types/auth.js";
import type { LoginInput, RegisterInput } from "../validators/auth.validators.js";
import { AppError } from "../utils/app-error.js";

const PASSWORD_ROUNDS = 12;
const DUMMY_PASSWORD_HASH = "$2b$12$8sLareFS7sUKynaECXApZOkt2IJ.WxH8lb66ADsef4JFDXsMOVMJi";

const authUserSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  emailVerified: true,
  createdAt: true,
  updatedAt: true,
} as const;

const loginUserSelect = {
  ...authUserSelect,
  passwordHash: true,
} as const;

export async function registerUser(input: RegisterInput): Promise<AuthUser> {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existingUser) {
    throw new AppError("Ya existe una cuenta con ese correo", 409);
  }

  const passwordHash = await bcrypt.hash(input.password, PASSWORD_ROUNDS);

  return prisma.user.create({
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      passwordHash,
    },
    select: authUserSelect,
  });
}

export async function authenticateUser(input: LoginInput): Promise<AuthUser> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: loginUserSelect,
  });
  const passwordMatches = await bcrypt.compare(
    input.password,
    user?.passwordHash ?? DUMMY_PASSWORD_HASH,
  );

  if (!user || !passwordMatches) {
    throw new AppError("Correo o contraseña incorrectos", 401);
  }

  const { passwordHash: _passwordHash, ...authUser } = user;
  return authUser;
}

export function findAuthUserById(id: string): Promise<AuthUser | null> {
  return prisma.user.findUnique({
    where: { id },
    select: authUserSelect,
  });
}
