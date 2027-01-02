import { z } from "zod";

// Token validation

export const tokenSchema = z
  .string()
  .min(1)
  .max(64)
  .refine((t) => t !== "." && t !== "..");

// Public catalog

export const catalogSchema = z.object({
  expiresAt: z.string().nullable(),

  items: z.array(
    z.object({
      productId: z.string(),

      name: z.string(),

      color: z.string().nullable(),

      price: z.number(),
    }),
  ),
});

// Order validation

export const orderSchema = z.object({
  name: z.string().trim().min(1).max(120),

  phone: z
    .string()
    .trim()
    .regex(/^\+992\d{9}$/),

  items: z
    .array(
      z.object({
        productId: z.uuid(),

        quantity: z.number().int().min(1).max(1000000),
      }),
    )
    .min(1)
    .max(200)
    .refine(
      (rows) => new Set(rows.map((r) => r.productId)).size === rows.length,
    ),
});

// Successful order

export const receiptSchema = z.object({
  number: z.string(),

  total: z.number(),
});

// Types

export type Catalog = z.infer<typeof catalogSchema>;

export type OrderInput = z.infer<typeof orderSchema>;

export type Receipt = z.infer<typeof receiptSchema>;
