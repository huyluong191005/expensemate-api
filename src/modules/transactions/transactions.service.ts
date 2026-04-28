import { Prisma, TransactionType } from "@prisma/client";

import { HttpError } from "../../common/errors/http-error";
import { prisma } from "../../database/prisma";
import type {
  CreateTransactionInput,
  ListTransactionsQuery,
  UpdateTransactionInput
} from "./transactions.schemas";

const transactionInclude = {
  category: {
    select: {
      id: true,
      name: true,
      type: true
    }
  }
} satisfies Prisma.TransactionInclude;

type TransactionRecord = Prisma.TransactionGetPayload<{ include: typeof transactionInclude }>;

const startOfDay = (date: Date) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

const nextDay = (date: Date) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1));

const toTransactionResponse = (transaction: TransactionRecord) => ({
  ...transaction,
  amount: Number(transaction.amount)
});

const findOwnedTransaction = async (userId: string, transactionId: string) => {
  const transaction = await prisma.transaction.findFirst({
    where: { id: transactionId, userId },
    include: transactionInclude
  });

  if (!transaction) {
    throw new HttpError(404, "Transaction not found");
  }

  return transaction;
};

const validateCategoryForTransaction = async (
  userId: string,
  categoryId: string,
  type: TransactionType
) => {
  const category = await prisma.category.findFirst({
    where: { id: categoryId, userId },
    select: { id: true, type: true }
  });

  if (!category) {
    throw new HttpError(404, "Category not found");
  }

  if (String(category.type) !== String(type)) {
    throw new HttpError(400, "Transaction type must match category type");
  }
};

export const transactionsService = {
  create: async (userId: string, data: CreateTransactionInput) => {
    await validateCategoryForTransaction(userId, data.categoryId, data.type);

    const transaction = await prisma.transaction.create({
      data: {
        userId,
        categoryId: data.categoryId,
        type: data.type,
        amount: data.amount,
        note: data.note,
        paymentMethod: data.paymentMethod,
        transactionDate: data.transactionDate
      },
      include: transactionInclude
    });

    return toTransactionResponse(transaction);
  },

  list: async (userId: string, query: ListTransactionsQuery) => {
    const where: Prisma.TransactionWhereInput = { userId };

    if (query.type) {
      where.type = query.type;
    }

    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }

    if (query.from || query.to) {
      where.transactionDate = {
        gte: query.from ? startOfDay(query.from) : undefined,
        lt: query.to ? nextDay(query.to) : undefined
      };
    }

    if (query.keyword) {
      where.OR = [
        { note: { contains: query.keyword, mode: "insensitive" } },
        { paymentMethod: { contains: query.keyword, mode: "insensitive" } },
        { category: { name: { contains: query.keyword, mode: "insensitive" } } }
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const orderBy = {
      [query.sortBy]: query.sortOrder
    } as Prisma.TransactionOrderByWithRelationInput;

    const [total, transactions] = await prisma.$transaction([
      prisma.transaction.count({ where }),
      prisma.transaction.findMany({
        where,
        include: transactionInclude,
        orderBy,
        skip,
        take: query.limit
      })
    ]);

    return {
      data: transactions.map(toTransactionResponse),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit)
      }
    };
  },

  getById: async (userId: string, transactionId: string) => {
    const transaction = await findOwnedTransaction(userId, transactionId);
    return toTransactionResponse(transaction);
  },

  update: async (userId: string, transactionId: string, data: UpdateTransactionInput) => {
    const existingTransaction = await findOwnedTransaction(userId, transactionId);
    const nextType = data.type ?? existingTransaction.type;
    const nextCategoryId = data.categoryId ?? existingTransaction.categoryId;

    await validateCategoryForTransaction(userId, nextCategoryId, nextType);

    const transaction = await prisma.transaction.update({
      where: { id: existingTransaction.id },
      data: {
        type: data.type,
        amount: data.amount,
        note: data.note,
        paymentMethod: data.paymentMethod,
        transactionDate: data.transactionDate,
        category: data.categoryId ? { connect: { id: data.categoryId } } : undefined
      },
      include: transactionInclude
    });

    return toTransactionResponse(transaction);
  },

  delete: async (userId: string, transactionId: string) => {
    const transaction = await findOwnedTransaction(userId, transactionId);

    await prisma.transaction.delete({
      where: { id: transaction.id }
    });
  }
};
