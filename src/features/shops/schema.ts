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