import "server-only";

import { cache } from "react";

import { api } from "@/shared/api/api";

import { productsListSchema } from "./schema";

// Get products

export const getProducts = cache(
  async (search?: string, cursor?: string) => {
    const response = await api.get("/products", {
      params: {
        search: search || undefined,
        cursor: cursor || undefined,
        limit: 10,
      },
    });

    return productsListSchema.parse(response.data);
  }
);