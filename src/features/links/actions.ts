"use server";

import axios from "axios";

import { z } from "zod";

import { redirect } from "next/navigation";

import { revalidatePath } from "next/cache";

import { api } from "@/shared/api/api";

import { requireRole } from "@/features/auth";

import { getWholesalers } from "@/features/wholesalers/queries";

import { inputSchema, linkSchema, type LinkInput } from "./schema";

// Error handler

function message(error: unknown) {
  if (axios.isAxiosError(error)) {
    const response = error.response;

    if (response?.status === 401) {
      redirect("/login");
    }

    if (response?.status === 403) {
      redirect("/forbidden");
    }

    const text = response?.data?.error?.message;

    if (typeof text === "string") {
      return text;
    }
  }

  return "Результат не подтверждён. Проверьте список перед повтором.";
}

// Get wholesalers for select

export async function getRecipients(cursor?: string) {
  const data = await getWholesalers("", z.uuid().optional().parse(cursor));

  return {
    items: data.items.map(({ id, name, phone }) => ({
      id,
      name,
      phone,
    })),

    nextCursor: data.nextCursor,
  };
}

// Create order link

export async function createLink(input: LinkInput) {
  await requireRole("ADMIN");

  const result = inputSchema.safeParse(input);

  if (!result.success) {
    return {
      error: "Проверьте товары и цены",
    };
  }

  const { expiresAt } = result.data;

  // Check expiration date

  if (expiresAt && Date.parse(expiresAt) <= Date.now()) {
    return {
      error: "Выберите будущую дату и время",
    };
  }

  try {
    const response = await api.post("/order-links", result.data);

    const link = linkSchema.parse(response.data);

    revalidatePath("/links");

    return {
      link,
    };
  } catch (error) {
    return {
      error: message(error),
    };
  }
}

// Enable or disable link

export async function toggleLink(id: string, isActive: boolean) {
  await requireRole("ADMIN");

  const data = z
    .object({
      id: z.uuid(),
      isActive: z.boolean(),
    })
    .parse({
      id,
      isActive,
    });

  try {
    const response = await api.patch("/order-links/" + data.id, {
      isActive: data.isActive,
    });

    const link = linkSchema.parse(response.data);

    revalidatePath("/links");

    return data.isActive && link.status !== "ACTIVE" ? "Ссылка недоступна" : "";
  } catch (error) {
    return message(error);
  }
}
