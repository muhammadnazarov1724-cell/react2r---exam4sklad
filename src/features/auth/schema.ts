import { z } from "zod";

// Login

export const loginSchema = z.object({
  login: z
    .string()
    .trim()
    .min(1, "Введите логин")
    .max(200),

  password: z
    .string()
    .min(1, "Введите пароль")
    .max(128),
});

// User

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  login: z.string(),

  role: z.enum(["ADMIN", "CASHIER"]),

  shop: z
    .object({
      id: z.string(),
      name: z.string(),
    })
    .nullable(),
});

// Tokens

export const tokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
});

// Auth Response

export const authResponseSchema = tokensSchema.extend({
  user: userSchema,
});

// Types

export type LoginInput = z.infer<typeof loginSchema>;

export type User = z.infer<typeof userSchema>;

export type Tokens = z.infer<typeof tokensSchema>;

export type AuthResponse = z.infer<typeof authResponseSchema>;