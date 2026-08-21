import { prisma } from "../config/database.js";
import { AppError } from "../utils/app-error.js";
import type { CreateSubjectInput, UpdateSubjectInput } from "../validators/subject.validators.js";

const subjectSelect = {
  id: true,
  name: true,
  color: true,
  createdAt: true,
  updatedAt: true,
} as const;

export function listSubjects(userId: string) {
  return prisma.subject.findMany({
    where: { userId },
    orderBy: [{ name: "asc" }, { createdAt: "asc" }],
    select: subjectSelect,
  });
}

export async function createSubject(userId: string, input: CreateSubjectInput) {
  await ensureNameAvailable(userId, input.name);

  return prisma.subject.create({
    data: { userId, ...input },
    select: subjectSelect,
  });
}

export async function updateSubject(userId: string, subjectId: string, input: UpdateSubjectInput) {
  await findOwnedSubject(userId, subjectId);

  if (input.name !== undefined) {
    await ensureNameAvailable(userId, input.name, subjectId);
  }

  return prisma.subject.update({
    where: { id: subjectId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.color !== undefined ? { color: input.color } : {}),
    },
    select: subjectSelect,
  });
}

export async function deleteSubject(userId: string, subjectId: string) {
  const result = await prisma.subject.deleteMany({
    where: { id: subjectId, userId },
  });

  if (result.count === 0) {
    throw new AppError("Materia no encontrada", 404);
  }

  return { id: subjectId };
}

async function findOwnedSubject(userId: string, subjectId: string) {
  const subject = await prisma.subject.findFirst({
    where: { id: subjectId, userId },
    select: { id: true },
  });

  if (!subject) {
    throw new AppError("Materia no encontrada", 404);
  }

  return subject;
}

async function ensureNameAvailable(userId: string, name: string, ignoredSubjectId?: string) {
  const existingSubject = await prisma.subject.findFirst({
    where: {
      userId,
      name,
      ...(ignoredSubjectId ? { id: { not: ignoredSubjectId } } : {}),
    },
    select: { id: true },
  });

  if (existingSubject) {
    throw new AppError("Ya tienes una materia con ese nombre", 409);
  }
}
