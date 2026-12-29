import { z } from "zod";

// Income

export const incomeSchema = z.object({
  total: z.number(),
  shops: z.number(),
  wholesale: z.number(),
});

// Expenses

export const expensesSchema = z.object({
  total: z.number(),
  purchases: z.number(),
  receiptExpenses: z.number(),
});

// Debt

export const debtSchema = z.object({
  total: z.number(),
  debtorsCount: z.number(),
});

// Income by day

export const incomeByDaySchema = z.object({
  date: z.string(),
  shops: z.number(),
  wholesale: z.number(),
});

// Top products

export const topProductSchema = z.object({
  product: z.object({
    id: z.string(),
    name: z.string(),
  }),

  quantity: z.number(),
  sum: z.number(),
});

// Dashboard

export const dashboardSchema = z.object({
  month: z.string(),

  income: incomeSchema,
  expenses: expensesSchema,

  balance: z.number(),
  profit: z.number(),

  debt: debtSchema,

  incomeByDay: z.array(incomeByDaySchema),

  topProducts: z.array(topProductSchema),

  newOrdersCount: z.number(),
  pendingReturnsCount: z.number(),
});

// New orders

export const dashboardOrderSchema = z.object({
  id: z.string(),
  number: z.string(),
  status: z.literal("NEW"),
  createdAt: z.string(),
  contactName: z.string(),
  itemsCount: z.number(),
  total: z.number(),
});

export const dashboardOrdersSchema = z.object({
  items: z.array(dashboardOrderSchema),
  nextCursor: z.string().nullable(),
});

// Types

export type Dashboard = z.infer<typeof dashboardSchema>;

export type IncomeByDay = z.infer<typeof incomeByDaySchema>;

export type TopProduct = z.infer<typeof topProductSchema>;

export type DashboardOrder = z.infer<typeof dashboardOrderSchema>;