"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Store, Pencil, Package, Tag } from "lucide-react";

import { formatMoney, formatQuantity } from "@/shared/lib/format";

import { ProductForm } from "./product-form";

import type { ProductDetails } from "../schema";

type Props = {
  product: ProductDetails;
};

export function ProductDetailsCard({ product }: Props) {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);

  function handleSuccess() {
    setIsOpen(false);

    router.refresh();
  }

  return (
    <>
      {/* Название товара */}

      <section className="rounded-card bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex min-w-0 items-center gap-5">
            <div className="flex size-20 shrink-0 items-center justify-center rounded-card bg-receipt font-display text-3xl font-bold text-primary">
              {product.name.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <h1 className="break-words font-display text-xl font-bold lg:text-3xl">
                {product.name}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-3 text-muted">
                <span className="rounded-lg bg-background px-3 py-1 text-sm font-semibold">
                  {product.code}
                </span>

                {product.color && <span>{product.color}</span>}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="flex h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-6 font-bold text-white transition hover:bg-blue-800"
          >
            <Pencil size={20} />
            Изменить товар
          </button>
        </div>
      </section>

      {/* Остатки */}

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="stock-panel stock-hub rounded-card bg-receipt p-6">
          <div className="flex items-center justify-between">
            <p className="text-lg font-bold">На складе</p>
          </div>

          <p className="mt-5 font-display text-3xl font-bold lg:text-4xl">
            {formatQuantity(product.warehouseQty)}
          </p>
        </div>

        <div className="stock-panel stock-shop rounded-card bg-success p-6">
          <div className="flex items-center justify-between">
            <p className="text-lg font-bold">В магазинах</p>
          </div>

          <p className="mt-5 font-display text-3xl font-bold lg:text-4xl">
            {formatQuantity(product.shopsQty)}
          </p>
        </div>
      </section>

      <div className="price-grid">
        <section className="rounded-card bg-white p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <Tag size={25} className="text-primary" />

            <h2 className="text-2xl font-bold">Цены</h2>
          </div>

          <div className="grid gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-1 rounded-xl bg-background px-4 py-3">
              <p className="text-muted">Обошлась за 1 шт</p>

              <p className="text-lg font-bold">
                {product.lastUnitCost === null
                  ? "—"
                  : formatMoney(product.lastUnitCost)}
              </p>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-1 rounded-xl bg-background px-4 py-3">
              <p className="text-muted">Цена для оптовика</p>

              <p className="text-lg font-bold">
                {formatMoney(product.wholesalePrice)}
              </p>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-1 rounded-xl bg-background px-4 py-3">
              <p className="text-muted">Цена в магазине</p>

              <p className="text-lg font-bold text-primary">
                {formatMoney(product.retailPrice)}
              </p>
            </div>
          </div>
        </section>

        {/* Остатки по магазинам */}

        <section className="rounded-card bg-white p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <Store size={25} className="text-primary" />

            <h2 className="text-2xl font-bold">Остатки по магазинам</h2>
          </div>

          {product.shops.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-muted">
              <Package size={36} />

              <p>Товар ещё не передавали в магазины</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {product.shops.map((item) => (
                <div
                  key={item.shop.id}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-background">
                      <Store size={20} className="text-muted" />
                    </div>

                    <p className="font-semibold">{item.shop.name}</p>
                  </div>

                  <p className="shrink-0 text-lg font-bold">
                    {formatQuantity(item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {isOpen && (
        <ProductForm
          product={product}
          onClose={() => setIsOpen(false)}
          onSuccess={handleSuccess}
        />
      )}
    </>
  );
}
