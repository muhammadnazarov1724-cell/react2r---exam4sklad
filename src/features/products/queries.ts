import "server-only";

import axios from "axios";

import { cache } from "react";
import { notFound, redirect } from "next/navigation";

import { api } from "@/shared/api/api";

import {
  productsListSchema,
  productDetailsSchema,
  movementsListSchema,
} from "./schema";

// Get products

export const getProducts = cache(async (search?: string, cursor?: string) => {
  const response = await api.get("/products", {
    params: {
      search: search || undefined,
      cursor: cursor || undefined,
      limit: 10,
    },
  });

  return productsListSchema.parse(response.data);
});

// Get product by ID

export const getProductById = cache(async (id: string) => {
  try {
    const response = await api.get(`/products/${id}`);

    return productDetailsSchema.parse(response.data);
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

// Get product movements

export const getProductMovements = cache(
  async (id: string, cursor?: string) => {
    const response = await api.get(`/products/${id}/movements`, {
      params: {
        cursor: cursor || undefined,
        limit: 5,
      },
    });

    return movementsListSchema.parse(response.data);
  },
);
