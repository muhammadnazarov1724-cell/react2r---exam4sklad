import { z } from "zod";

// Money

const moneySchema = z
  .number({
    error: "Введите сумму",
  })
  .positive("Сумма должна быть больше нуля")
  .max(1000000, "Максимальная сумма — 1 000 000")
  .multipleOf(0.01, "Максимум два знака после запятой");

// Receipt item

export const receiptItemSchema = z.object({
  productId: z.uuid("Выберите товар"),

  quantity: z
    .number({
      error: "Введите количество",
    })
    .int("Введите целое число")
    .positive("Количество должно быть больше нуля")
    .max(1000000, "Слишком большое количество"),

  purchasePrice: moneySchema,
});

// Expense

export const expenseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Введите название расхода")
    .max(120, "Максимум 120 символов"),

  amount: moneySchema,
});

// Receipt input

export const receiptInputSchema = z.object({
  date: z.iso
    .date("Выберите дату")
    .refine((date) => date >= "2000-01-01", "Слишком старая дата")
    .refine((date) => {
      const today = new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Asia/Dushanbe",
      }).format(new Date());

      return date <= today;
    }, "Дата не может быть в будущем"),

  items: z
    .array(receiptItemSchema)
    .min(1, "Добавьте хотя бы один товар")
    .max(200, "Максимум 200 товаров")
    .superRefine((items, ctx) => {
      const ids = new Set<string>();

      items.forEach((item, index) => {
        if (ids.has(item.productId)) {
          ctx.addIssue({
            code: "custom",
            path: [index, "productId"],
            message: "Этот товар уже добавлен",
          });
        }

        ids.add(item.productId);
      });
    }),

  expenses: z.array(expenseSchema).max(20, "Максимум 20 расходов"),
});

// Receipt

export const receiptSchema = z.object({
  id: z.string(),
  number: z.string(),
  date: z.string(),
  itemsCount: z.number(),
  purchaseTotal: z.number(),
  expenseTotal: z.number(),
  total: z.number(),
});

// Receipts list

export const receiptsListSchema = z.object({
  items: z.array(receiptSchema),
  nextCursor: z.string().nullable(),
});

// Types

export type Receipt = z.infer<typeof receiptSchema>;

export type ReceiptItem = z.infer<typeof receiptItemSchema>;

export type Expense = z.infer<typeof expenseSchema>;

export type ReceiptInput = z.infer<typeof receiptInputSchema>;

export type ReceiptsListResponse = z.infer<typeof receiptsListSchema>;

export type BatchFilters = {
  productId?: string;
  from?: string;
  to?: string;
};
