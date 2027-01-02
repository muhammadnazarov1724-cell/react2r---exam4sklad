import { z } from "zod";

// Transfer validation

export const transferSchema = z.object({
  shopId: z.uuid("Выберите магазин"),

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
      (items) =>
        new Set(items.map((item) => item.productId)).size === items.length,

      "Товар повторяется",
    ),
});

// Transfer type

export type TransferInput = z.infer<typeof transferSchema>;

// Backend error

export const errorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});

// Insufficient stock

export const shortagesSchema = z.array(
  z.object({
    productId: z.string(),
    available: z.number().int().min(0),
  }),
);

// Validation errors

export const fieldsSchema = z.array(
  z.object({
    path: z.string(),
    message: z.string(),
  }),
);
