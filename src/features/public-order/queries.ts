import "server-only";

import axios from "axios";

import { api } from "@/shared/api/api";

import { catalogSchema, tokenSchema } from "./schema";

// Link errors

export function linkProblem(error: unknown) {
  if (!axios.isAxiosError(error)) {
    return;
  }

  const response = error.response;

  // Unknown link

  if (response?.status === 404) {
    return "Ссылка не найдена";
  }

  // Disabled or expired link

  if (response?.status === 410) {
    if (response.data?.error?.code === "LINK_DISABLED") {
      return "Ссылка отключена";
    }

    return "Срок ссылки истёк";
  }
}

// Get public products

export async function getCatalog(token: string) {
  if (!tokenSchema.safeParse(token).success) {
    return {
      problem: "Ссылка не найдена",
    };
  }

  try {
    const response = await api.get(
      "/public/order-links/" + encodeURIComponent(token),
    );

    return {
      catalog: catalogSchema.parse(response.data),
    };
  } catch (error) {
    const problem = linkProblem(error);

    if (problem) {
      return {
        problem,
      };
    }

    throw error;
  }
}
