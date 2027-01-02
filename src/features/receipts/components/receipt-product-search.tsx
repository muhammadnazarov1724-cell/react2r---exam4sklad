"use client";

import { useEffect, useState, useRef } from "react";

import { Search, Plus, Check, LoaderCircle, X } from "lucide-react";

import { ProductForm } from "@/features/products/client";

import type { Product } from "@/features/products";

import { formatQuantity } from "@/shared/lib/format";

import { searchReceiptProducts } from "../actions";

type Props = {
  selectedIds: string[];
  onSelect: (product: Product) => void;
  transferMode?: boolean;
};

export function ReceiptProductSearch({
  selectedIds,
  onSelect,
  transferMode = false,
}: Props) {
  const [search, setSearch] = useState("");

  const [products, setProducts] = useState<Product[]>([]);

  const [cursor, setCursor] = useState<string | null>(null);

  const [isOpen, setIsOpen] = useState(false);

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const [error, setError] = useState("");

  const [retry, setRetry] = useState(0);

  const requestId = useRef(0);

  // Search with debounce

  useEffect(() => {
    if (!isOpen) return;

    const currentRequest = ++requestId.current;

    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError("");

      try {
        const result = await searchReceiptProducts(search.trim());

        if (currentRequest !== requestId.current) {
          return;
        }

        if (!result.success) {
          setProducts([]);
          setCursor(null);
          setError(result.message);

          return;
        }

        setProducts(result.data.items);
        setCursor(result.data.nextCursor);
      } catch {
        if (currentRequest === requestId.current) {
          setError("Не удалось найти товары");
        }
      } finally {
        if (currentRequest === requestId.current) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      requestId.current++;
    };
  }, [search, isOpen, retry]);

  // Load more

  async function handleLoadMore() {
    if (!cursor || isLoading) return;

    const currentRequest = ++requestId.current;

    setIsLoading(true);
    setError("");

    try {
      const result = await searchReceiptProducts(search.trim(), cursor);

      if (currentRequest !== requestId.current) {
        return;
      }

      if (!result.success) {
        setError(result.message);
        return;
      }

      setProducts((prev) => [...prev, ...result.data.items]);

      setCursor(result.data.nextCursor);
    } catch {
      if (currentRequest === requestId.current) {
        setError("Не удалось загрузить товары");
      }
    } finally {
      if (currentRequest === requestId.current) {
        setIsLoading(false);
      }
    }
  }

  // Select product

  function handleSelect(product: Product) {
    if (selectedIds.includes(product.id)) return;

    onSelect(product);

    setSearch("");
    setProducts([]);
    setCursor(null);
    setIsOpen(false);
    setIsLoading(false);
  }

  return (
    <>
      <div className="space-y-4 rounded-card bg-white p-5 sm:p-6">
        <h3 className="text-lg font-bold">Добавить товар</h3>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={22}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />

            <label htmlFor="receipt-search" className="sr-only">
              Поиск товара
            </label>

            <input
              id="receipt-search"
              type="text"
              value={search}
              maxLength={100}
              autoComplete="off"
              placeholder="Название или код товара"
              onFocus={() => setIsOpen(true)}
              onChange={(e) => {
                setSearch(e.target.value);
                setProducts([]);
                setCursor(null);
                setError("");
                setIsLoading(true);
                setIsOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setIsOpen(false);
                }

                if (e.key === "Enter") {
                  e.preventDefault();
                }
              }}
              className="h-14 w-full rounded-2xl border border-slate-200 bg-background px-12 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
            />

            {isOpen && (
              <button
                type="button"
                aria-label="Закрыть поиск"
                onClick={() => {
                  setIsOpen(false);
                  setIsLoading(false);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-muted"
              >
                <X size={20} />
              </button>
            )}
          </div>

          {!transferMode && (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setIsCreateOpen(true);
              }}
              className="flex h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-receipt px-5 font-bold text-primary transition hover:brightness-95"
            >
              <Plus size={22} />
              Новый товар
            </button>
          )}
        </div>

        {isOpen && (
          <div className="max-h-80 overflow-y-auto rounded-2xl border border-slate-200">
            {products.map((product) => {
              const selected = selectedIds.includes(product.id);

              return (
                <button
                  key={product.id}
                  type="button"
                  disabled={
                    selected || (transferMode && product.warehouseQty <= 0)
                  }
                  onClick={() => handleSelect(product)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 border-b border-slate-100 p-4 text-left transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-receipt font-bold text-primary">
                      {product.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <p className="font-bold">{product.name}</p>

                      <p className="text-sm text-muted">
                        {product.code}
                        {" · "}
                        На складе {formatQuantity(product.warehouseQty)}
                      </p>
                    </div>
                  </div>

                  {selected ? (
                    <Check size={22} className="text-green-700" />
                  ) : (
                    <Plus size={22} className="text-primary" />
                  )}
                </button>
              );
            })}

            {isLoading && (
              <div className="flex justify-center p-5">
                <LoaderCircle size={26} className="animate-spin text-primary" />
              </div>
            )}

            {!isLoading && !error && products.length === 0 && (
              <p className="p-5 text-center text-muted">Товары не найдены</p>
            )}

            {error && (
              <div className="space-y-2 p-4 text-center">
                <p className="text-error">{error}</p>

                <button
                  type="button"
                  onClick={() => {
                    if (cursor && products.length) {
                      handleLoadMore();
                    } else {
                      setRetry((prev) => prev + 1);
                    }
                  }}
                  className="cursor-pointer font-bold text-primary"
                >
                  Повторить
                </button>
              </div>
            )}

            {cursor && !isLoading && !error && (
              <button
                type="button"
                onClick={handleLoadMore}
                className="w-full cursor-pointer p-4 font-bold text-primary hover:bg-background"
              >
                Загрузить ещё
              </button>
            )}
          </div>
        )}
      </div>

      {isCreateOpen && (
        <ProductForm
          onClose={() => setIsCreateOpen(false)}
          onSuccess={(product) => {
            handleSelect(product);
            setIsCreateOpen(false);
          }}
        />
      )}
    </>
  );
}
