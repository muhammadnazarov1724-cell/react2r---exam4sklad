import { z } from "zod";

// Shop

export const shopSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string().nullable(),
  stockQty: z.number().int(),
  monthIncome: z.number(),
});

// Shops list

export const shopsListSchema = z.object({
  items: z.array(shopSchema),
  nextCursor: z.string().nullable(),
});

// Create and update shop

export const shopInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Введите название магазина")
    .max(120, "Максимум 120 символов"),

  address: z
    .string()
    .trim()
    .max(200, "Максимум 200 символов"),
});

// Types

export type Shop = z.infer<typeof shopSchema>;

export type ShopInput = z.infer<typeof shopInputSchema>;

export type ShopsListResponse = z.infer<
  typeof shopsListSchema
>;

// Cashier

export const cashierSchema = z.object({
  id: z.string(),

  name: z.string(),

  login: z.string(),

  shop: z.object({
    id: z.string(),
    name: z.string(),
  }),

  isActive: z.boolean(),
});

// Cashiers list

export const cashiersListSchema = z.object({
  items: z.array(cashierSchema),
  nextCursor: z.string().nullable(),
});

// Create and update cashier

export function cashierFormSchema(edit: boolean) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, "Введите имя")
      .max(120, "Максимум 120 символов"),

    shopId: z.uuid("Выберите магазин"),

    login: edit
      ? z.string()
      : z
          .string()
          .trim()
          .min(3, "Минимум 3 символа")
          .max(32, "Максимум 32 символа")
          .regex(
            /^[a-z0-9._-]+$/,
            "Разрешены a–z, 0–9, точка, дефис и _",
          ),

    password: z
      .string()
      .max(128, "Максимум 128 символов")
      .refine(
        (value) =>
          (edit && value === "") || value.length >= 8,
        "Минимум 8 символов",
      ),
  });
}

// Cashier types

export type Cashier = z.infer<typeof cashierSchema>;

export type CashierInput = z.infer<
  ReturnType<typeof cashierFormSchema>
>;