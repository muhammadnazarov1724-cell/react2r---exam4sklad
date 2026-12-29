"use server";

import axios from "axios";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { api } from "@/shared/api/api";

import { saveTokens, clearTokens, REFRESH_COOKIE } from "@/shared/lib/session";

import {
  loginSchema,
  authResponseSchema,
  type LoginInput,
  type User,
} from "./schema";

export type ActionResult =
  { success: true; role: User["role"] } | { success: false; message: string };

// Login

export async function loginUser(data: LoginInput): Promise<ActionResult> {
  const result = loginSchema.safeParse(data);

  if (!result.success) {
    return {
      success: false,
      message: "Проверьте введённые данные",
    };
  }

  try {
    const response = await api.post("/auth/login", result.data);

    const auth = authResponseSchema.parse(response.data);

    await saveTokens(auth.accessToken, auth.refreshToken);

    return {
      success: true,
      role: auth.user.role,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        return {
          success: false,
          message: "Неверный логин или пароль",
        };
      }

      if (error.response?.status === 429) {
        return {
          success: false,
          message: "Слишком много попыток. Попробуйте позже",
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
      message: "Не удалось выполнить вход",
    };
  }
}

// Logout

export async function logoutUser() {
  const cookieStore = await cookies();

  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;

  try {
    if (refreshToken) {
      await api.post("/auth/logout", {
        refreshToken,
      });
    }
  } catch {
    // Завершаем локальную сессию даже при ошибке сервера.
  }

  await clearTokens();

  redirect("/login");
}
