import { prisma } from "../../database/prisma";
import { HttpError } from "../../common/errors/http-error";
import type { CreateCategoryInput, UpdateCategoryInput } from "./categories.schemas";

const findOwnedCategory = async (userId: string, categoryId: string) => {
  const category = await prisma.category.findFirst({
    where: { id: categoryId, userId }
  });

  if (!category) {
    throw new HttpError(404, "Category not found");
  }

  return category;
};

const ensureCategoryNameIsAvailable = async (
  userId: string,
  name: string,
  type: CreateCategoryInput["type"],
  ignoredCategoryId?: string
) => {
  const duplicate = await prisma.category.findFirst({
    where: {
      userId,
      name,
      type,
      id: ignoredCategoryId ? { not: ignoredCategoryId } : undefined
    },
    select: { id: true }
  });

  if (duplicate) {
    throw new HttpError(409, "Category name already exists for this type");
  }
};

export const categoriesService = {
  create: async (userId: string, data: CreateCategoryInput) => {
    await ensureCategoryNameIsAvailable(userId, data.name, data.type);

    return prisma.category.create({
      data: {
        userId,
        name: data.name,
        type: data.type,
        color: data.color,
        icon: data.icon
      }
    });
  },

  list: async (userId: string) =>
    prisma.category.findMany({
      where: { userId },
      orderBy: [{ type: "asc" }, { name: "asc" }]
    }),

  getById: async (userId: string, categoryId: string) => findOwnedCategory(userId, categoryId),

  update: async (userId: string, categoryId: string, data: UpdateCategoryInput) => {
    const category = await findOwnedCategory(userId, categoryId);
    const nextName = data.name ?? category.name;
    const nextType = data.type ?? category.type;

    await ensureCategoryNameIsAvailable(userId, nextName, nextType, category.id);

    if (data.type && data.type !== category.type) {
      const [transactionCount, budgetCount] = await Promise.all([
        prisma.transaction.count({ where: { categoryId: category.id } }),
        prisma.budget.count({ where: { categoryId: category.id } })
      ]);

      if (transactionCount > 0 || budgetCount > 0) {
        throw new HttpError(409, "Cannot change category type while it has transactions or budgets");
      }
    }

    return prisma.category.update({
      where: { id: category.id },
      data: {
        name: data.name,
        type: data.type,
        color: data.color,
        icon: data.icon
      }
    });
  },

  delete: async (userId: string, categoryId: string) => {
    const category = await findOwnedCategory(userId, categoryId);
    const [transactionCount, budgetCount] = await Promise.all([
      prisma.transaction.count({ where: { categoryId: category.id } }),
      prisma.budget.count({ where: { categoryId: category.id } })
    ]);

    if (transactionCount > 0 || budgetCount > 0) {
      throw new HttpError(409, "Cannot delete category with transactions or budgets");
    }

    await prisma.category.delete({
      where: { id: category.id }
    });
  }
};
