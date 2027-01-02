"use server";

import axios from "axios";

import { revalidatePath } from "next/cache";

import { api } from "@/shared/api/api";

import { linkProblem } from "./queries";

import {
  orderSchema,
  receiptSchema,
  tokenSchema,
  type OrderInput,
} from "./schema";

// Send public order

export async function sendOrder(token: string, input: OrderInput) {
  // Token validation

  if (!tokenSchema.safeParse(token).success) {
    return {
      problem: "Ссылка не найдена",
    };
  }

  // Order validation

  const parsed = orderSchema.safeParse(input);

  if (!parsed.success) {
    return {
      error: "Проверьте имя, телефон и количество товаров",
    };
  }

  try {
    // POST

    const response = await api.post(
      "/public/order-links/" + encodeURIComponent(token) + "/orders",
      parsed.data,
    );

    // Response validation

    const receipt = receiptSchema.parse(response.data);

    // Update admin pages

    revalidatePath("/orders");

    revalidatePath("/");

    revalidatePath("/wholesalers");

    return {
      receipt,
    };
  } catch (error) {
    // Link errors

    const problem = linkProblem(error);

    if (problem) {
      return {
        problem,
      };
    }

    // Other errors

    if (axios.isAxiosError(error)) {
      if (error.response?.status === 429) {
        return {
          error: "Слишком много запросов. Подождите немного.",
        };
      }

      if (error.response?.status === 400) {
        return {
          error: "Проверьте контакты и состав заказа.",
        };
      }
    }

    return {
      error:
        "Нет подтверждения. Перед повтором уточните у продавца, получен ли заказ.",
    };
  }
}
