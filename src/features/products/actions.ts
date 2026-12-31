"use server";

import axios from "axios";
import { z } from "zod";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/shared/api/api";
import { requireRole } from "@/features/auth";

import { getProductMovements, getProducts } from "./queries";

import {
    MovementsListResponse,
  productInputSchema,
  productSchema,
  type Product,
  type ProductInput,
  type ProductsListResponse,
} from "./schema";

type ProductError = {
  success: false;
  message: string;
  fields?: Partial<Record<keyof ProductInput, string>>;
};

type ProductResult = { success: true; product: Product } | ProductError;

type DeleteResult = { success: true } | ProductError;

type LoadMoreResult =
  { success: true; data: ProductsListResponse } | ProductError;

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

// Обработка ошибок

function handleProductError(error: unknown): ProductError {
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
        message: "Товар не найден",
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
      const { message, details } = result.data.error;

      const fields: ProductError["fields"] = {};

      for (const detail of details ?? []) {
        const field = detail.path;

        if (
          field === "name" ||
          field === "color" ||
          field === "wholesalePrice" ||
          field === "retailPrice"
        ) {
          fields[field] = detail.message;
        }
      }

      return {
        success: false,
        message,
        fields,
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

// Create product

export async function createProduct(
  data: ProductInput,
): Promise<ProductResult> {
  await requireRole("ADMIN");

  const result = productInputSchema.safeParse(data);

  if (!result.success) {
    return {
      success: false,
      message: "Проверьте введённые данные",
    };
  }

  try {
    const response = await api.post("/products", result.data);

    const product = productSchema.parse(response.data);

    revalidatePath("/products");

    return {
      success: true,
      product,
    };
  } catch (error) {
    return handleProductError(error);
  }
}

// Update product

export async function updateProduct(
  id: string,
  data: ProductInput,
): Promise<ProductResult> {
  await requireRole("ADMIN");

  const result = productInputSchema.safeParse(data);

  if (!result.success || !z.uuid().safeParse(id).success) {
    return {
      success: false,
      message: "Проверьте введённые данные",
    };
  }

  try {
    const response = await api.patch(`/products/${id}`, result.data);

    const product = productSchema.parse(response.data);

    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/");

    return {
      success: true,
      product,
    };
  } catch (error) {
    return handleProductError(error);
  }
}

// Delete product

export async function deleteProduct(id: string): Promise<DeleteResult> {
  await requireRole("ADMIN");

  if (!z.uuid().safeParse(id).success) {
    return {
      success: false,
      message: "Неверный идентификатор товара",
    };
  }

  try {
    await api.delete(`/products/${id}`);

    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/");

    return {
      success: true,
    };
  } catch (error) {
    return handleProductError(error);
  }
}

// Load more products

export async function loadMoreProducts(
  search: string,
  cursor: string,
): Promise<LoadMoreResult> {
  await requireRole("ADMIN");

  if (
    !z.string().max(100).safeParse(search).success ||
    !z.uuid().safeParse(cursor).success
  ) {
    return {
      success: false,
      message: "Неверные параметры поиска",
    };
  }

  try {
    const data = await getProducts(search, cursor);

    return {
      success: true,
      data,
    };
  } catch (error) {
    return handleProductError(error);
  }
}

// Load more movements

type LoadMovementsResult =
  | {
      success: true;
      data: MovementsListResponse;
    }
  | ProductError;

export async function loadMoreMovements(
  productId: string,
  cursor: string
): Promise<LoadMovementsResult> {
  await requireRole("ADMIN");

  if (
    !z.uuid().safeParse(productId).success ||
    !z.uuid().safeParse(cursor).success
  ) {
    return {
      success: false,
      message: "Неверные параметры запроса",
    };
  }

  try {
    const data = await getProductMovements(
      productId,
      cursor
    );

    return {
      success: true,
      data,
    };
  } catch (error) {
    return handleProductError(error);
  }
}