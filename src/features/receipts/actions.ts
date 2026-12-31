"use server";

import axios from "axios";
import { z } from "zod";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/shared/api/api";

import { requireRole } from "@/features/auth";

import {
  receiptInputSchema,
  receiptSchema,
  type ReceiptInput,
  type ReceiptsListResponse,
} from "./schema";

import { getReceipts, getBatches, type BatchesListResponse } from "./queries";
import { getProducts, ProductsListResponse } from "../products";

// Types

type ReceiptError = {
  success: false;
  message: string;
  fields?: {
    path: string;
    message: string;
  }[];
};

type CreateReceiptResult =
  | {
      success: true;
      id: string;
    }
  | ReceiptError;

type LoadReceiptsResult =
  | {
      success: true;
      data: ReceiptsListResponse;
    }
  | ReceiptError;

type LoadBatchesResult =
  | {
      success: true;
      data: BatchesListResponse;
    }
  | ReceiptError;

// Validation

const batchFiltersSchema = z.object({
  productId: z.uuid().optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
});

const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),

    details: z
      .array(
        z.object({
          path: z.string(),
          message: z.string(),
        }),
      )
      .optional(),
  }),
});

// Handle errors

function handleReceiptError(error: unknown): ReceiptError {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;

    if (status === 401) {
      redirect("/login");
    }

    if (status === 403) {
      redirect("/forbidden");
    }

    if (status === 404) {
      return {
        success: false,
        message: "Один из товаров не найден",
      };
    }

    if (status === 429) {
      return {
        success: false,
        message: "Слишком много запросов. Подождите минуту",
      };
    }

    const result = apiErrorSchema.safeParse(error.response?.data);

    if (result.success) {
      return {
        success: false,
        message: result.data.error.message,
        fields: result.data.error.details,
      };
    }

    if (!error.response) {
      return {
        success: false,
        message: "Нет соединения с сервером",
      };
    }
  }

  return {
    success: false,
    message: "Произошла ошибка. Попробуйте ещё раз",
  };
}

// Create receipt

export async function createReceipt(
  data: ReceiptInput,
): Promise<CreateReceiptResult> {
  await requireRole("ADMIN");

  const result = receiptInputSchema.safeParse(data);

  if (!result.success) {
    return {
      success: false,
      message: "Проверьте введённые данные",

      fields: result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    };
  }

  try {
    const response = await api.post("/receipts", result.data);

    const receipt = receiptSchema.parse(response.data);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/receipts");
    revalidatePath("/batches");

    for (const item of result.data.items) {
      revalidatePath(`/products/${item.productId}`);
    }

    return {
      success: true,
      id: receipt.id,
    };
  } catch (error) {
    return handleReceiptError(error);
  }
}

// Load more receipts

export async function loadMoreReceipts(
  cursor: string,
): Promise<LoadReceiptsResult> {
  await requireRole("ADMIN");

  if (!z.uuid().safeParse(cursor).success) {
    return {
      success: false,
      message: "Неверный курсор",
    };
  }

  try {
    const data = await getReceipts(cursor);

    return {
      success: true,
      data,
    };
  } catch (error) {
    return handleReceiptError(error);
  }
}

// Load more batches

export async function loadMoreBatches(
  filters: z.infer<typeof batchFiltersSchema>,
  cursor: string,
): Promise<LoadBatchesResult> {
  await requireRole("ADMIN");

  const result = batchFiltersSchema.safeParse(filters);

  if (!result.success || !z.uuid().safeParse(cursor).success) {
    return {
      success: false,
      message: "Неверные параметры фильтра",
    };
  }

  try {
    const data = await getBatches(result.data, cursor);

    return {
      success: true,
      data,
    };
  } catch (error) {
    return handleReceiptError(error);
  }
}


// Search products for receipt

type SearchProductsResult =
  | {
      success: true;
      data: ProductsListResponse;
    }
  | ReceiptError;

export async function searchReceiptProducts(
  search: string,
  cursor?: string
): Promise<SearchProductsResult> {
  await requireRole("ADMIN");

  const result = z
    .object({
      search: z.string().trim().max(100),
      cursor: z.uuid().optional(),
    })
    .safeParse({
      search,
      cursor,
    });

  if (!result.success) {
    return {
      success: false,
      message: "Неверные параметры поиска",
    };
  }

  try {
    const data = await getProducts(
      result.data.search,
      result.data.cursor
    );

    return {
      success: true,
      data,
    };
  } catch (error) {
    return handleReceiptError(error);
  }
}