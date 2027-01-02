import { z } from "zod";

// Order link

export const linkSchema = z.object({
  id: z.string(),

  token: z.string(),

  wholesaler: z
    .object({
      id: z.string(),
      name: z.string(),
    })
    .nullable(),

  itemsCount: z.number().int(),

  expiresAt: z.string().nullable(),

  createdAt: z.string(),

  status: z.enum(["ACTIVE", "EXPIRED", "DISABLED"]),
});

// Links list

export const linksSchema = z.object({
  items: z.array(linkSchema),

  nextCursor: z.string().nullable(),
});

// Create link validation

export const inputSchema = z.object({
  wholesalerId: z.uuid().optional(),

  expiresAt: z.iso.datetime().optional(),

  items: z
    .array(
      z.object({
        productId: z.uuid(),

        price: z.number().positive().max(1000000).multipleOf(0.01),
      }),
    )
    .min(1)
    .max(200)
    .refine(
      (rows) => new Set(rows.map((row) => row.productId)).size === rows.length,
    ),
});

// Types

export type OrderLink = z.infer<typeof linkSchema>;

export type LinkInput = z.infer<typeof inputSchema>;
