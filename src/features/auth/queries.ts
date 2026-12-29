import "server-only";

import axios from "axios";

import { cache } from "react";
import { redirect } from "next/navigation";

import { api } from "@/shared/api/api";

import {
  userSchema,
  type User,
} from "./schema";

// Current user

export const getMe = cache(async () => {
  try {
    const response = await api.get("/auth/me");

    return userSchema.parse(response.data);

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

// Role protection

export async function requireRole(role: User["role"]) {
  const user = await getMe();

  if (user.role !== role) {
    redirect("/forbidden");
  }

  return user;
}