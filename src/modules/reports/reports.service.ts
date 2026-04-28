import { TransactionType } from "@prisma/client";

import { prisma } from "../../database/prisma";
import type { CashFlowQuery, MonthQuery } from "./reports.schemas";

const round = (value: number) => Math.round(value * 100) / 100;

const getMonthRange = (month: string) => {
  const [year, monthNumber] = month.split("-").map(Number);
  const start = new Date(Date.UTC(year, monthNumber - 1, 1));
  const end = new Date(Date.UTC(year, monthNumber, 1));

  return { start, end };
};

const startOfDay = (date: Date) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

const nextDay = (date: Date) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1));

const getMonthKey = (date: Date) =>
  `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;

export const reportsService = {
  monthlySummary: async (userId: string, query: MonthQuery) => {
    const { start, end } = getMonthRange(query.month);
    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        transactionDate: {
          gte: start,
          lt: end
        }
      },
      include: {
        category: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    let totalIncome = 0;
    let totalExpense = 0;
    const expenseCategories = new Map<string, { categoryId: string; categoryName: string; amount: number }>();

    for (const transaction of transactions) {
      const amount = Number(transaction.amount);

      if (transaction.type === TransactionType.INCOME) {
        totalIncome += amount;
      } else {
        totalExpense += amount;
        const current = expenseCategories.get(transaction.categoryId) ?? {
          categoryId: transaction.categoryId,
          categoryName: transaction.category.name,
          amount: 0
        };

        current.amount += amount;
        expenseCategories.set(transaction.categoryId, current);
      }
    }

    return {
      month: query.month,
      totalIncome: round(totalIncome),
      totalExpense: round(totalExpense),
      netSavings: round(totalIncome - totalExpense),
      transactionCount: transactions.length,
      topExpenseCategories: Array.from(expenseCategories.values())
        .map((category) => ({ ...category, amount: round(category.amount) }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5)
    };
  },

  categoryBreakdown: async (userId: string, query: MonthQuery) => {
    const { start, end } = getMonthRange(query.month);
    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        transactionDate: {
          gte: start,
          lt: end
        }
      },
      include: {
        category: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    const totals = new Map<
      string,
      {
        categoryId: string;
        categoryName: string;
        type: TransactionType;
        amount: number;
      }
    >();
    let totalAmount = 0;

    for (const transaction of transactions) {
      const amount = Number(transaction.amount);
      const key = `${transaction.categoryId}:${transaction.type}`;
      const current = totals.get(key) ?? {
        categoryId: transaction.categoryId,
        categoryName: transaction.category.name,
        type: transaction.type,
        amount: 0
      };

      current.amount += amount;
      totalAmount += amount;
      totals.set(key, current);
    }

    return Array.from(totals.values())
      .map((item) => ({
        categoryId: item.categoryId,
        categoryName: item.categoryName,
        type: item.type,
        amount: round(item.amount),
        percentage: totalAmount === 0 ? 0 : round((item.amount / totalAmount) * 100)
      }))
      .sort((a, b) => b.amount - a.amount);
  },

  cashFlow: async (userId: string, query: CashFlowQuery) => {
    const from = startOfDay(query.from);
    const to = nextDay(query.to);
    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        transactionDate: {
          gte: from,
          lt: to
        }
      },
      select: {
        type: true,
        amount: true,
        transactionDate: true
      }
    });

    const monthlyTotals = new Map<string, { month: string; income: number; expense: number; net: number }>();
    let cursor = new Date(Date.UTC(query.from.getUTCFullYear(), query.from.getUTCMonth(), 1));
    const lastMonth = new Date(Date.UTC(query.to.getUTCFullYear(), query.to.getUTCMonth(), 1));

    while (cursor <= lastMonth) {
      const month = getMonthKey(cursor);
      monthlyTotals.set(month, { month, income: 0, expense: 0, net: 0 });
      cursor = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 1));
    }

    for (const transaction of transactions) {
      const month = getMonthKey(transaction.transactionDate);
      const current = monthlyTotals.get(month);

      if (!current) {
        continue;
      }

      const amount = Number(transaction.amount);

      if (transaction.type === TransactionType.INCOME) {
        current.income += amount;
      } else {
        current.expense += amount;
      }

      current.net = current.income - current.expense;
    }

    return Array.from(monthlyTotals.values()).map((item) => ({
      month: item.month,
      income: round(item.income),
      expense: round(item.expense),
      net: round(item.net)
    }));
  }
};
