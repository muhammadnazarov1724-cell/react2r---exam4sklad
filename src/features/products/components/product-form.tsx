"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { LoaderCircle, Save } from "lucide-react";

import { Modal } from "@/shared/ui/modal";

import { createProduct, updateProduct } from "../actions";

import { productInputSchema, type Product, type ProductInput } from "../schema";

type Props = {
  product?: Product;
  onClose: () => void;
  onSuccess: (product: Product) => void;
};

const inputStyle =
  "mt-2 h-14 w-full rounded-2xl border border-slate-200 bg-background px-4 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10 aria-invalid:border-error";

export function ProductForm({ product, onClose, onSuccess }: Props) {
  const isEdit = Boolean(product);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProductInput>({
    resolver: zodResolver(productInputSchema),

    defaultValues: {
      name: product?.name ?? "",
      color: product?.color ?? "",
      wholesalePrice: product?.wholesalePrice,
      retailPrice: product?.retailPrice,
    },
  });

  async function onSubmit(data: ProductInput) {
    try {
      const result = product
        ? await updateProduct(product.id, data)
        : await createProduct(data);

      if (!result.success) {
        const fields = [
          "name",
          "color",
          "wholesalePrice",
          "retailPrice",
        ] as const;

        for (const field of fields) {
          const message = result.fields?.[field];

          if (message) {
            setError(field, { message });
          }
        }

        setError("root", {
          message: result.message,
        });

        return;
      }

      onSuccess(result.product);
    } catch {
      setError("root", {
        message: "Не удалось сохранить. Попробуйте ещё раз",
      });
    }
  }

  return (
    <Modal
      title={isEdit ? "Изменить товар" : "Новый товар"}
      onClose={onClose}
      locked={isSubmitting}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {/* Название */}

        <div>
          <label htmlFor="name" className="font-semibold">
            Название товара
          </label>

          <input
            id="name"
            placeholder="Например, чайник"
            className={inputStyle}
            aria-invalid={!!errors.name}
            {...register("name")}
          />

          {errors.name && (
            <p className="mt-2 text-sm text-error">{errors.name.message}</p>
          )}
        </div>

        {/* Цвет */}

        <div>
          <label htmlFor="color" className="font-semibold">
            Цвет
          </label>

          <input
            id="color"
            placeholder="Например, белый"
            className={inputStyle}
            aria-invalid={!!errors.color}
            {...register("color")}
          />

          {errors.color && (
            <p className="mt-2 text-sm text-error">{errors.color.message}</p>
          )}
        </div>

        {/* Цены */}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="wholesalePrice" className="font-semibold">
              Оптом, $
            </label>

            <input
              id="wholesalePrice"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              className={inputStyle}
              aria-invalid={!!errors.wholesalePrice}
              {...register("wholesalePrice", {
                valueAsNumber: true,
              })}
            />

            {errors.wholesalePrice && (
              <p className="mt-2 text-sm text-error">
                {errors.wholesalePrice.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="retailPrice" className="font-semibold">
              В магазине, $
            </label>

            <input
              id="retailPrice"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              className={inputStyle}
              aria-invalid={!!errors.retailPrice}
              {...register("retailPrice", {
                valueAsNumber: true,
              })}
            />

            {errors.retailPrice && (
              <p className="mt-2 text-sm text-error">
                {errors.retailPrice.message}
              </p>
            )}
          </div>
        </div>

        {/* Общая ошибка */}

        {errors.root && (
          <p
            role="alert"
            className="rounded-2xl bg-red-50 p-4 text-sm text-error"
          >
            {errors.root.message}
          </p>
        )}

        {/* Кнопки */}

        <div className="flex gap-3 pt-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-14 flex-1 cursor-pointer rounded-2xl bg-background font-semibold transition hover:bg-slate-200 disabled:opacity-50"
          >
            Отмена
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-14 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary font-bold text-white transition hover:bg-blue-800 disabled:opacity-50"
          >
            {isSubmitting ? (
              <LoaderCircle size={20} className="animate-spin" />
            ) : (
              <Save size={20} />
            )}

            {isSubmitting ? "Сохраняем..." : "Сохранить"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
