import "server-only";

import axios from "axios";

import { cache } from "react";
import { redirect } from "next/navigation";

import { api } from "@/shared/api/api";

import { cashiersListSchema, shopsListSchema } from "./schema";

// Get shops

export const getShops = cache(async () => {
  try {
    const response = await api.get("/shops");

    return shopsListSchema.parse(response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        redirect("/login");
      }

      if (error.response?.status === 403) {
        redirect("/forbidden");
      }
    }

    throw error;
  }
});

// Get cashiers

export const getCashiers = cache(async () => {
  try {
    const response = await api.get("/cashiers");

    return cashiersListSchema.parse(response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        redirect("/login");
      }

      if (error.response?.status === 403) {
        redirect("/forbidden");
      }
    }

    throw error;
  }
});