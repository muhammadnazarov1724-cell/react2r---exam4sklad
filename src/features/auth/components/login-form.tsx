"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";

import { loginSchema, type LoginInput } from "../schema";

import { loginUser } from "../actions";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const inputStyle =
  "mt-2 h-14 w-full rounded-2xl border border-slate-300 bg-white px-4 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10 aria-invalid:border-error";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),

    defaultValues: {
      login: "",
      password: "",
    },
  });

  async function onSubmit(data: LoginInput) {
    try {
      const result = await loginUser(data);

      if (!result.success) {
        setError("root", {
          message: result.message,
        });

        return;
      }

      if (result.role === "ADMIN") {
        router.replace("/");
      } else {
        router.replace("/pos");
      }
    } catch {
      setError("root", {
        message: "Не удалось связаться с сервером",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label htmlFor="login" className="font-semibold">
          Логин
        </label>

        <input
          id="login"
          type="text"
          placeholder="Введите логин"
          autoComplete="username"
          className={inputStyle}
          aria-invalid={!!errors.login}
          {...register("login")}
        />

        {errors.login && (
          <p className="mt-2 text-sm text-error">{errors.login.message}</p>
        )}
      </div>

      <div>
        <label className="font-semibold" htmlFor="password">
          Пароль
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Введите пароль"
            autoComplete="current-password"
            className={`${inputStyle} pr-12`}
            aria-invalid={!!errors.password}
            {...register("password")}
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
            className="absolute right-4 top-1/2 mt-1 -translate-y-1/2 cursor-pointer text-muted hover:text-primary"
          >
            {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
          </button>
        </div>
      </div>

      {errors.root && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-error">
          {errors.root.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="h-14 w-full cursor-pointer rounded-2xl bg-primary font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Входим..." : "Войти"}
      </button>
    </form>
  );
}
