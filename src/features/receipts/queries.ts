import "server-only";

import axios from "axios";

import { z } from "zod";
import { cache } from "react";

import { notFound, redirect } from "next/navigation";

import { api } from "@/shared/api/api";

import { batchSchema } from "@/features/products";

import {
  receiptSchema,
  expenseSchema,
  receiptsListSchema,
  type BatchFilters,
} from "./schema";

// Receipt details schema

const receiptDetailsSchema = receiptSchema.extend({
  batches: z.array(batchSchema),
  expenses: z.array(expenseSchema),
});

// Batches list schema

const batchesListSchema = z.object({
  items: z.array(batchSchema),
  nextCursor: z.string().nullable(),
});

// Types

export type ReceiptDetails = z.infer<typeof receiptDetailsSchema>;

export type BatchesListResponse = z.infer<typeof batchesListSchema>;

// Get receipts

export const getReceipts = cache(async (cursor?: string) => {
  const response = await api.get("/receipts", {
    params: {
      cursor: cursor || undefined,
      limit: 10,
    },
  });

  return receiptsListSchema.parse(response.data);
});

// Get receipt by ID

export const getReceiptById = cache(async (id: string) => {
  try {
    const response = await api.get(`/receipts/${id}`);

    return receiptDetailsSchema.parse(response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        notFound();
      }

      if (error.response?.status === 403) {
        redirect("/forbidden");
      }

      if (error.response?.status === 401) {
        redirect("/login");
      }
    }

    throw error;
  }
});

// Get batches

export async function getBatches(filters: BatchFilters = {}, cursor?: string) {
  const response = await api.get("/batches", {
    params: {
      productId: filters.productId || undefined,

      from: filters.from || undefined,

      to: filters.to || undefined,

      cursor: cursor || undefined,

      limit: 10,
    },
  });

  return batchesListSchema.parse(response.data);
}
