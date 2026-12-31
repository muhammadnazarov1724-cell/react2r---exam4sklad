"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { LoaderCircle, Store } from "lucide-react";

import { Modal } from "@/shared/ui/modal";

import { shopInputSchema, type Shop, type ShopInput } from "../schema";

import { createShop, updateShop } from "../actions";

type Props = {
  shop?: Shop;
  onClose: () => void;
  onSuccess: () => void;
};

const inputStyle =
  "mt-2 h-14 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-primary";

export function ShopForm({ shop, onClose, onSuccess }: Props) {
  const isEdit = Boolean(shop);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ShopInput>({
    resolver: zodResolver(shopInputSchema),

    defaultValues: {
      name: shop?.name ?? "",
      address: shop?.address ?? "",
    },
  });

  async function onSubmit(data: ShopInput) {
    try {
      const result = shop
        ? await updateShop(shop.id, data)
        : await createShop(data);

      if (!result.success) {
        setError("root", {
          message: result.message,
        });

        return;
      }

      onSuccess();
    } catch {
      setError("root", {
        message: "Не удалось связаться с сервером",
      });
    }
  }

  return (
    <Modal
      title={isEdit ? "Изменить магазин" : "Новый магазин"}
      onClose={onClose}
      locked={isSubmitting}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="flex items-center gap-4 rounded-2xl bg-receipt/60 p-4">
          <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-white">
            <Store size={25} />
          </div>

          <div>
            <p className="font-bold">Данные магазина</p>

            <p className="mt-1 text-sm text-muted">
              Укажите название и адрес торговой точки
            </p>
          </div>
        </div>

        {/* Название */}

        <div>
          <label htmlFor="shop-name" className="font-semibold">
            Название магазина
          </label>

          <input
            id="shop-name"
            type="text"
            placeholder="Например, Магазин №1"
            maxLength={120}
            className={inputStyle}
            aria-invalid={!!errors.name}
            {...register("name")}
          />

          {errors.name && (
            <p className="mt-2 text-sm text-error">{errors.name.message}</p>
          )}
        </div>

        {/* Адрес */}

        <div>
          <label htmlFor="shop-address" className="font-semibold">
            Адрес
          </label>

          <input
            id="shop-address"
            type="text"
            placeholder="Введите адрес магазина"
            maxLength={200}
            className={inputStyle}
            aria-invalid={!!errors.address}
            {...register("address")}
          />

          {errors.address && (
            <p className="mt-2 text-sm text-error">{errors.address.message}</p>
          )}
        </div>

        {/* Ошибка */}

        {errors.root && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-4 text-sm text-error"
          >
            {errors.root.message}
          </p>
        )}

        {/* Кнопки */}

        <div className="flex gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="h-14 flex-1 cursor-pointer rounded-2xl bg-background font-bold hover:bg-slate-200 disabled:opacity-50"
          >
            Отмена
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-14 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary font-bold text-white disabled:opacity-50"
          >
            {isSubmitting && (
              <LoaderCircle size={20} className="animate-spin" />
            )}

            {isSubmitting ? "Сохраняем..." : isEdit ? "Сохранить" : "Создать"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
