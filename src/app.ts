import express from "express";

import { errorHandler } from "./common/middleware/error-handler";
import { notFound } from "./common/middleware/not-found";
import authRoutes from "./modules/auth/auth.routes";
import budgetsRoutes from "./modules/budgets/budgets.routes";
import categoriesRoutes from "./modules/categories/categories.routes";
import reportsRoutes from "./modules/reports/reports.routes";
import transactionsRoutes from "./modules/transactions/transactions.routes";

export const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString()
  });
});

app.use("/auth", authRoutes);
app.use("/categories", categoriesRoutes);
app.use("/transactions", transactionsRoutes);
app.use("/budgets", budgetsRoutes);
app.use("/reports", reportsRoutes);

app.use(notFound);
app.use(errorHandler);
