import { CategoryType, Prisma, TransactionType } from "@prisma/client";

import { HttpError } from "../../common/errors/http-error";
import { prisma } from "../../database/prisma";
import type { CreateBudgetInput, UpdateBudgetInput } from "./budgets.schemas";

const budgetInclude = {
  category: {
    select: {
      id: true,
      name: true,
      type: true
    }
  }
} satisfies Prisma.BudgetInclude;

type BudgetRecord = Prisma.BudgetGetPayload<{ include: typeof budgetInclude }>;

const getMonthRange = (month: string) => {
  const [year, monthNumber] = month.split("-").map(Number);
  const start = new Date(Date.UTC(year, monthNumber - 1, 1));
  const end = new Date(Date.UTC(year, monthNumber, 1));

  return { start, end };
};

const round = (value: number) => Math.round(value * 100) / 100;

const findOwnedBudget = async (userId: string, budgetId: string) => {
  const budget = await prisma.budget.findFirst({
    where: { id: budgetId, userId },
    include: budgetInclude
  });

  if (!budget) {
    throw new HttpError(404, "Budget not found");
  }

  return budget;
};

const ensureExpenseCategory = async (userId: string, categoryId: string) => {
  const category = await prisma.category.findFirst({
    where: { id: categoryId, userId },
    select: { id: true, type: true }
  });

  if (!category) {
    throw new HttpError(404, "Category not found");
  }

  if (category.type !== CategoryType.EXPENSE) {
    throw new HttpError(400, "Budget can only be created for EXPENSE categories");
  }
};

const ensureBudgetIsAvailable = async (
  userId: string,
  categoryId: string,
  month: string,
  ignoredBudgetId?: string
) => {
  const duplicate = await prisma.budget.findFirst({
    where: {
      userId,
      categoryId,
      month,
      id: ignoredBudgetId ? { not: ignoredBudgetId } : undefined
    },
    select: { id: true }
  });

  if (duplicate) {
    throw new HttpError(409, "Budget already exists for this category and month");
  }
};

const getSpentAmount = async (userId: string, categoryId: string, month: string) => {
  const { start, end } = getMonthRange(month);
  const result = await prisma.transaction.aggregate({
    where: {
      userId,
      categoryId,
      type: TransactionType.EXPENSE,
      transactionDate: {
        gte: start,
        lt: end
      }
    },
    _sum: {
      amount: true
    }
  });

  return Number(result._sum.amount ?? 0);
};

const toBudgetResponse = async (budget: BudgetRecord) => {
  const limitAmount = Number(budget.limitAmount);
  const spentAmount = await getSpentAmount(budget.userId, budget.categoryId, budget.month);
  const remainingAmount = limitAmount - spentAmount;
  const usagePercentage = limitAmount === 0 ? 0 : (spentAmount / limitAmount) * 100;

  return {
    ...budget,
    limitAmount,
    spentAmount: round(spentAmount),
    remainingAmount: round(remainingAmount),
    usagePercentage: round(usagePercentage)
  };
};

export const budgetsService = {
  create: async (userId: string, data: CreateBudgetInput) => {
    await ensureExpenseCategory(userId, data.categoryId);
    await ensureBudgetIsAvailable(userId, data.categoryId, data.month);

    const budget = await prisma.budget.create({
      data: {
        userId,
        categoryId: data.categoryId,
        month: data.month,
        limitAmount: data.limitAmount
      },
      include: budgetInclude
    });

    return toBudgetResponse(budget);
  },

  list: async (userId: string) => {
    const budgets = await prisma.budget.findMany({
      where: { userId },
      include: budgetInclude,
      orderBy: [{ month: "desc" }, { createdAt: "desc" }]
    });

    return Promise.all(budgets.map(toBudgetResponse));
  },

  getById: async (userId: string, budgetId: string) => {
    const budget = await findOwnedBudget(userId, budgetId);
    return toBudgetResponse(budget);
  },

  update: async (userId: string, budgetId: string, data: UpdateBudgetInput) => {
    const existingBudget = await findOwnedBudget(userId, budgetId);
    const nextCategoryId = data.categoryId ?? existingBudget.categoryId;
    const nextMonth = data.month ?? existingBudget.month;

    if (data.categoryId) {
      await ensureExpenseCategory(userId, data.categoryId);
    }

    await ensureBudgetIsAvailable(userId, nextCategoryId, nextMonth, existingBudget.id);

    const budget = await prisma.budget.update({
      where: { id: existingBudget.id },
      data: {
        category: data.categoryId ? { connect: { id: data.categoryId } } : undefined,
        month: data.month,
        limitAmount: data.limitAmount
      },
      include: budgetInclude
    });

    return toBudgetResponse(budget);
  },

  delete: async (userId: string, budgetId: string) => {
    const budget = await findOwnedBudget(userId, budgetId);

    await prisma.budget.delete({
      where: { id: budget.id }
    });
  }
};
