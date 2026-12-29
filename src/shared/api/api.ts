import "server-only";

import axios from "axios";
import { cookies } from "next/headers";

import { ACCESS_COOKIE } from "@/shared/lib/session";

export const api = axios.create({
  baseURL: process.env.API_URL,
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  if (
    config.url === "/auth/login" ||
    config.url === "/auth/refresh" ||
    config.url?.startsWith("/public/")
  ) {
    return config;
  }

  const cookieStore = await cookies();

  const token = cookieStore.get(ACCESS_COOKIE)?.value;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});