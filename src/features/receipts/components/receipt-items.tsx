"use client";

import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

import Image from "next/image";
import { Trash2 } from "lucide-react";

import { formatMoney, formatQuantity } from "@/shared/lib/format";

import type { Product } from "@/features/products";

import type { ReceiptInput } from "../schema";

import { ReceiptProductSearch } from "./receipt-product-search";

type Props = {
  products: Record<string, Product>;
  onProductAdded: (product: Product) => void;
  today: string;
};

const inputStyle =
  "mt-2 h-14 w-full rounded-2xl border border-slate-200 bg-background px-4 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10 aria-invalid:border-error";

export function ReceiptItems({ products, onProductAdded, today }: Props) {
  const {
    control,
    register,
    clearErrors,
    formState: { errors },
  } = useFormContext<ReceiptInput>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const items = useWatch({
    control,
    name: "items",
  });

  function handleAddProduct(product: Product) {
    const exists = items.some((item) => item.productId === product.id);

    if (exists || items.length >= 200) return;

    onProductAdded(product);

    append({
      productId: product.id,
      quantity: 1,
      purchasePrice: 0,
    });

    clearErrors("items");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-2xl font-bold">Состав поставки</h2>

        <div>
          <label
            htmlFor="receipt-date"
            className="text-sm font-semibold text-muted"
          >
            Дата прихода
          </label>

          <input
            id="receipt-date"
            type="date"
            min="2000-01-01"
            max={today}
            className="mt-2 block h-14 rounded-2xl bg-white px-5 outline-none focus:ring-2 focus:ring-primary"
            {...register("date")}
          />

          {errors.date && (
            <p className="mt-2 text-sm text-error">{errors.date.message}</p>
          )}
        </div>
      </div>

      {/* Товары */}

      {fields.map((field, index) => {
        const product = products[field.productId];

        const item = items[index];

        const sum = (item?.quantity || 0) * (item?.purchasePrice || 0);

        return (
          <div key={field.id} className="rounded-card bg-white p-5 sm:p-6">
            <input type="hidden" {...register(`items.${index}.productId`)} />

            <div className="mb-6 flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-receipt text-xl font-bold text-primary">
                  {product?.name.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h3 className="break-words text-lg font-bold">
                    {product?.name}
                  </h3>

                  <p className="mt-1 text-sm text-muted">
                    Сейчас на складе{" "}
                    {formatQuantity(product?.warehouseQty ?? 0)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label={`Убрать ${product?.name}`}
                onClick={() => remove(index)}
                className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-red-50 text-error transition hover:bg-red-100"
              >
                <Trash2 size={20} />
              </button>
            </div>

            {errors.items?.[index]?.productId && (
              <p className="mb-3 text-sm text-error">
                {errors.items[index]?.productId?.message}
              </p>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              {/* Количество */}

              <div>
                <label htmlFor={`quantity-${index}`} className="font-semibold">
                  Сколько пришло, шт?
                </label>

                <input
                  id={`quantity-${index}`}
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Количество"
                  className={inputStyle}
                  aria-invalid={!!errors.items?.[index]?.quantity}
                  {...register(`items.${index}.quantity`, {
                    valueAsNumber: true,
                  })}
                />

                {errors.items?.[index]?.quantity && (
                  <p className="mt-2 text-sm text-error">
                    {errors.items[index]?.quantity?.message}
                  </p>
                )}
              </div>

              {/* Закупочная цена */}

              <div>
                <label htmlFor={`price-${index}`} className="font-semibold">
                  Цена покупки за 1 шт, $
                </label>

                <input
                  id={`price-${index}`}
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  className={inputStyle}
                  aria-invalid={!!errors.items?.[index]?.purchasePrice}
                  {...register(`items.${index}.purchasePrice`, {
                    valueAsNumber: true,
                  })}
                />

                {errors.items?.[index]?.purchasePrice && (
                  <p className="mt-2 text-sm text-error">
                    {errors.items[index]?.purchasePrice?.message}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 flex justify-between border-t border-slate-100 pt-4">
              <p className="text-muted">Сумма закупки</p>

              <p className="text-lg font-bold text-primary">
                {formatMoney(sum)}
              </p>
            </div>
          </div>
        );
      })}

      {fields.length === 0 && (
        <div className="rounded-card border border-dashed border-slate-300 bg-white/60 p-6 text-center">
          <Image
            src="/warehouse/parcel.webp"
            alt=""
            width={76}
            height={80}
            unoptimized
            className="mx-auto"
          />

          <h3 className="mt-4 text-lg font-bold">Добавьте первый товар</h3>

          <p className="mt-2 text-muted">
            Найдите существующий товар или создайте новый.
          </p>
        </div>
      )}

      {fields.length < 200 && (
        <ReceiptProductSearch
          selectedIds={items.map((item) => item.productId)}
          onSelect={handleAddProduct}
        />
      )}

      {(errors.items?.root?.message || errors.items?.message) && (
        <p className="text-error">
          {errors.items?.root?.message || errors.items?.message}
        </p>
      )}
    </div>
  );
}
