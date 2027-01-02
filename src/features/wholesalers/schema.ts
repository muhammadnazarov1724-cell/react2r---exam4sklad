import { z } from "zod";

// Create and edit validation

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),

  phone: z.string().trim().min(1).max(30),

  shopName: z.string().trim().max(200),

  city: z.string().trim().max(200),

  address: z.string().trim().max(200),
});

// Wholesaler response

export const wholesalerSchema = z.object({
  id: z.string(),

  name: z.string(),

  phone: z.string(),

  shopName: z.string().nullable(),

  city: z.string().nullable(),

  address: z.string().nullable(),

  shippedTotal: z.number(),

  paidTotal: z.number(),

  debt: z.number(),

  ordersCount: z.number().int(),
});

// Wholesaler type

export type Wholesaler = z.infer<typeof wholesalerSchema>;

// Payment validation

export const amountSchema = z
  .string()
  .trim()
  .regex(/^\d+(?:[.,]\d{1,2})?$/)
  .transform((value) => Number(value.replace(",", ".")))
  .pipe(z.number().positive().max(1000000));
