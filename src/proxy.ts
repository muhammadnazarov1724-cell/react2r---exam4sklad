import axios from "axios";

import { NextRequest, NextResponse } from "next/server";

import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  cookieOptions,
} from "@/shared/lib/session";

import {
  tokensSchema,
  userSchema,
  type Tokens,
} from "@/features/auth/schema";

const authApi = axios.create({
  baseURL: process.env.API_URL,
  timeout: 15000,
});

// Получение пользователя

async function getUser(accessToken: string) {
  const response = await authApi.get("/auth/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return userSchema.parse(response.data);
}

// Обновление токенов

async function refreshTokens(refreshToken: string) {
  const response = await authApi.post("/auth/refresh", {
    refreshToken,
  });

  return tokensSchema.parse(response.data);
}

// Переход на Login

function redirectToLogin(request: NextRequest) {
  const response = NextResponse.redirect(
    new URL("/login", request.url),
    303
  );

  response.cookies.delete(ACCESS_COOKIE);
  response.cookies.delete(REFRESH_COOKIE);

  return response;
}

// Proxy

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const accessToken =
    request.cookies.get(ACCESS_COOKIE)?.value;

  const refreshToken =
    request.cookies.get(REFRESH_COOKIE)?.value;

  if (!accessToken && !refreshToken) {
    return redirectToLogin(request);
  }

  let newTokens: Tokens | null = null;

  try {
    let user = null;

    if (accessToken) {
      try {
        user = await getUser(accessToken);
      } catch (error) {
        if (
          !axios.isAxiosError(error) ||
          error.response?.status !== 401
        ) {
          throw error;
        }
      }
    }

    if (!user) {
      if (!refreshToken) {
        return redirectToLogin(request);
      }

      newTokens = await refreshTokens(refreshToken);

      user = await getUser(newTokens.accessToken);

      request.cookies.set(
        ACCESS_COOKIE,
        newTokens.accessToken
      );

      request.cookies.set(
        REFRESH_COOKIE,
        newTokens.refreshToken
      );
    }

    const isPos =
      pathname === "/pos" ||
      pathname.startsWith("/pos/");

    const isForbidden = pathname === "/forbidden";

    let response = NextResponse.next({
      request: {
        headers: request.headers,
      },
    });

    if (!isForbidden) {
      if (user.role === "CASHIER" && !isPos) {
        response = NextResponse.redirect(
          new URL("/forbidden", request.url),
          303
        );
      }

      if (user.role === "ADMIN" && isPos) {
        response = NextResponse.redirect(
          new URL("/forbidden", request.url),
          303
        );
      }
    }

    if (newTokens) {
      response.cookies.set(
        ACCESS_COOKIE,
        newTokens.accessToken,
        {
          ...cookieOptions,
          maxAge: 60 * 15,
        }
      );

      response.cookies.set(
        REFRESH_COOKIE,
        newTokens.refreshToken,
        {
          ...cookieOptions,
          maxAge: 60 * 60 * 24 * 7,
        }
      );
    }

    return response;
  } catch (error) {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401
    ) {
      return redirectToLogin(request);
    }

    return new NextResponse(
      "Сервер временно недоступен. Попробуйте ещё раз.",
      { status: 503 }
    );
  }
}

export const config = {
  matcher: [
    "/",
    "/products/:path*",
    "/receipts/:path*",
    "/transfer/:path*",
    "/shops/:path*",
    "/orders/:path*",
    "/wholesalers/:path*",
    "/links/:path*",
    "/shipments/:path*",
    "/batches/:path*",
    "/returns/:path*",
    "/pos/:path*",
    "/forbidden",
  ],
};