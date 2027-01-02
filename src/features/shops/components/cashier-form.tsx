"use client";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { Modal } from "@/shared/ui/modal";

import { saveCashier } from "../actions";

import {
  cashierFormSchema,
  type Cashier,
  type CashierInput,
  type Shop,
} from "../schema";

type Props = {
  shops: Shop[];
  cashier: Cashier | null;
  onClose: () => void;
};

const field = "mt-2 block h-12 w-full rounded-xl px-4";

export function CashierForm({ shops, cashier, onClose }: Props) {
  const edit = cashier !== null;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CashierInput>({
    resolver: zodResolver(cashierFormSchema(edit)),

    defaultValues: {
      name: cashier?.name ?? "",
      shopId: cashier?.shop.id ?? "",
      login: cashier?.login ?? "",
      password: "",
    },
  });

  // Submit

  async function onSubmit(data: CashierInput) {
    try {
      const result = await saveCashier(cashier?.id ?? null, data);

      if (result.success) {
        onClose();
        return;
      }

      setError("root", {
        message: result.message,
      });
    } catch {
      setError("root", {
        message: "Не удалось связаться с сервером",
      });
    }
  }

  return (
    <Modal
      title={edit ? "Изменить кассира" : "Новый кассир"}
      onClose={onClose}
      locked={isSubmitting}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Name */}

        <label className="block">
          Имя
          <input className={field} {...register("name")} />
        </label>

        {/* Shop */}

        <label className="block">
          Магазин
          <select className={field} {...register("shopId")}>
            <option value="">Выберите магазин</option>

            {shops.map((shop) => (
              <option key={shop.id} value={shop.id}>
                {shop.name}
              </option>
            ))}
          </select>
        </label>

        {/* Login */}

        <label className="block">
          Логин
          <input
            className={field}
            readOnly={edit}
            autoComplete="off"
            {...register("login")}
          />
        </label>

        {/* Password */}

        <label className="block">
          {edit
            ? "Новый пароль (оставьте пустым, чтобы сохранить старый)"
            : "Пароль"}

          <input
            type="password"
            autoComplete="new-password"
            className={field}
            {...register("password")}
          />
        </label>

        {/* Errors */}

        {(["name", "shopId", "login", "password", "root"] as const).map(
          (key) =>
            errors[key]?.message && (
              <p key={key} role="alert" className="text-sm text-error">
                {errors[key]?.message}
              </p>
            ),
        )}

        {/* Submit */}

        <button
          disabled={isSubmitting}
          className="h-12 w-full rounded-xl bg-primary font-bold text-white disabled:opacity-50"
        >
          {isSubmitting ? "Сохраняем…" : "Сохранить"}
        </button>
      </form>
    </Modal>
  );
}
