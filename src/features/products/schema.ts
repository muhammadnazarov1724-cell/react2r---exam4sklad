import { z } from "zod";

// Product

export const productSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  color: z.string().nullable(),

  wholesalePrice: z.number(),
  retailPrice: z.number(),

  warehouseQty: z.number(),
  shopsQty: z.number(),

  lastUnitCost: z.number().nullable(),
});

// Products list

export const productsListSchema = z.object({
  items: z.array(productSchema),
  nextCursor: z.string().nullable(),
});

// Price validation

const priceSchema = z
  .number({
    error: "Введите цену",
  })
  .positive("Цена должна быть больше нуля")
  .max(1000000, "Максимальная цена — 1 000 000")
  .multipleOf(0.01, "Максимум два знака после запятой");

// Create and edit product

export const productInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Введите название товара")
    .max(120, "Максимум 120 символов"),

  color: z.string().trim().max(200, "Максимум 200 символов"),

  wholesalePrice: priceSchema,

  retailPrice: priceSchema,
});

// Types

export type Product = z.infer<typeof productSchema>;

export type ProductInput = z.infer<typeof productInputSchema>;

export type ProductsListResponse = z.infer<typeof productsListSchema>;
