"use server";

import axios from "axios";

import { z } from "zod";

import { redirect } from "next/navigation";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/features/auth";

import { api } from "@/shared/api/api";

import {
  transferSchema,
  shortagesSchema,
  errorSchema,
  fieldsSchema,
  type TransferInput,
} from "./schema";

// Error type

type Failure = {
  message: string;

  shortages?: z.infer<typeof shortagesSchema>;

  fields?: z.infer<typeof fieldsSchema>;
};

// Transfer products

export async function transferProducts(input: TransferInput): Promise<Failure> {
  await requireRole("ADMIN");

  // Validation

  const parsed = transferSchema.safeParse(input);

  if (!parsed.success) {
    return {
      message: "Проверьте магазин и количество товаров",
    };
  }

  let id: string;

  try {
    // POST

    const response = await api.post("/shipments/transfer", parsed.data);

    id = z.uuid().parse(response.data.id);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;

      if (status === 401) {
        redirect("/login");
      }

      if (status === 403) {
        redirect("/forbidden");
      }

      const result = errorSchema.safeParse(error.response?.data);

      if (result.success) {
        const { code, message, details } = result.data.error;

        // Недостаточно товара

        if (code === "INSUFFICIENT_STOCK") {
          return {
            message,

            shortages: shortagesSchema.safeParse(details).data,
          };
        }

        // Ошибки валидации

        if (code === "VALIDATION_ERROR") {
          return {
            message,

            fields: fieldsSchema.safeParse(details).data,
          };
        }

        return {
          message,
        };
      }
    }

    return {
      message:
        "Не удалось подтвердить результат. Проверьте остатки перед повтором.",
    };
  }

  // Revalidate

  for (const path of [
    "/transfer",
    "/products",
    "/shops",
    "/batches",
    "/shipments",
    "/pos",
    "/",
  ]) {
    revalidatePath(path);
  }

  for (const item of parsed.data.items) {
    revalidatePath("/products/" + item.productId);
  }

  // Redirect to shipment

  redirect("/shipments/" + id);
}
