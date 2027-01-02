"use server";

import axios from "axios";

import { z } from "zod";

import { redirect } from "next/navigation";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/features/auth";

import { api } from "@/shared/api/api";

import { formatMoney } from "@/shared/lib/format";

import { amountSchema, contactSchema } from "./schema";

// Wholesaler actions

export async function submitWholesaler(
  mode: "create" | "edit" | "delete" | "pay",
  id: string,
  form: FormData,
): Promise<string> {
  await requireRole("ADMIN");

  // Validate ID

  if (mode !== "create" && !z.uuid().safeParse(id).success) {
    return "Неверный идентификатор";
  }

  const path = "/wholesalers/" + id;

  let target = "";

  try {
    // Create or edit

    if (mode === "create" || mode === "edit") {
      const result = contactSchema.safeParse(Object.fromEntries(form));

      if (!result.success) {
        return "Проверьте имя, телефон и длину полей";
      }

      // Edit

      if (mode === "edit") {
        await api.patch(path, result.data);
      } else {
        // Create

        const response = await api.post("/wholesalers", result.data);

        target = "/wholesalers/" + z.uuid().parse(response.data.id);
      }
    }

    // Delete
    else if (mode === "delete") {
      await api.delete(path);

      target = "/wholesalers";
    }

    // Payment
    else if (mode === "pay") {
      const amount = amountSchema.safeParse(form.get("amount"));

      if (!amount.success) {
        return "Введите сумму от 0,01 до 1 000 000";
      }

      await api.post(path + "/payments", {
        amount: amount.data,
      });
    } else {
      return "Неизвестное действие";
    }
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;

      if (status === 401) {
        redirect("/login");
      }

      if (status === 403) {
        redirect("/forbidden");
      }

      const info = error.response?.data?.error;

      // Cannot delete

      if (info?.code === "IN_USE") {
        return "Оптовик используется в других записях";
      }

      // Payment exceeds debt

      if (info?.code === "PAYMENT_EXCEEDS_DEBT") {
        const debt = info.details?.debt;

        return typeof debt === "number"
          ? "Долг только " + formatMoney(debt)
          : "Сумма превышает долг";
      }

      if (status && status < 500 && typeof info?.message === "string") {
        return info.message;
      }
    }

    return "Результат не подтверждён. Обновите страницу и проверьте данные перед повтором.";
  }

  // Update pages

  revalidatePath("/");

  revalidatePath("/wholesalers");

  if (mode !== "create") {
    revalidatePath(path);
  }

  // Redirect

  if (target) {
    redirect(target);
  }

  return "";
}
