"use server";

import axios from "axios";
import { z } from "zod";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/shared/api/api";
import { requireRole } from "@/features/auth";

import {
  shopSchema,
  shopInputSchema,
  type Shop,
  type ShopInput,
} from "./schema";

type ShopError = {
  success: false;
  message: string;
};

type ShopResult =
  | { success: true; shop: Shop }
  | ShopError;

type DeleteResult =
  | { success: true }
  | ShopError;

// Error schema

const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});

// Handle errors

function handleShopError(error: unknown): ShopError {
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
        message: "Магазин не найден",
      };
    }

    if (status === 429) {
      return {
        success: false,
        message: "Слишком много запросов",
      };
    }

    const result = apiErrorSchema.safeParse(
      error.response?.data,
    );

    if (result.success) {
      return {
        success: false,
        message: result.data.error.message,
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
    message: "Не удалось выполнить операцию",
  };
}

// Create shop

export async function createShop(
  input: ShopInput,
): Promise<ShopResult> {
  await requireRole("ADMIN");

  const result = shopInputSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
    const response = await api.post("/shops", {
      name: result.data.name,
      address: result.data.address || undefined,
    });

    const shop = shopSchema.parse(response.data);

    revalidatePath("/shops");
    revalidatePath("/transfer");

    return {
      success: true,
      shop,
    };
  } catch (error) {
    return handleShopError(error);
  }
}

// Update shop

export async function updateShop(
  id: string,
  input: ShopInput,
): Promise<ShopResult> {
  await requireRole("ADMIN");

  if (!z.uuid().safeParse(id).success) {
    return {
      success: false,
      message: "Некорректный ID магазина",
    };
  }

  const result = shopInputSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  try {
const response = await api.patch(
  `/shops/${id}`,
  result.data,
);

    const shop = shopSchema.parse(response.data);

    revalidatePath("/shops");
    revalidatePath("/transfer");

    return {
      success: true,
      shop,
    };
  } catch (error) {
    return handleShopError(error);
  }
}

// Delete shop

export async function deleteShop(
  id: string,
): Promise<DeleteResult> {
  await requireRole("ADMIN");

  if (!z.uuid().safeParse(id).success) {
    return {
      success: false,
      message: "Некорректный ID магазина",
    };
  }

  try {
    await api.delete(`/shops/${id}`);

    revalidatePath("/shops");
    revalidatePath("/transfer");

    return {
      success: true,
    };
  } catch (error) {
    return handleShopError(error);
  }
}