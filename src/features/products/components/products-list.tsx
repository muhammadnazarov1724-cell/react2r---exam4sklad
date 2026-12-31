"use client";

import { useState, useTransition } from "react";

import Image from "next/image";
import Link from "next/link";

import { useRouter } from "next/navigation";

import { Plus, Pencil, Trash2, LoaderCircle, ChevronDown } from "lucide-react";

import { Modal } from "@/shared/ui/modal";

import { formatMoney, formatQuantity } from "@/shared/lib/format";

import { deleteProduct, loadMoreProducts } from "../actions";

import type { Product, ProductsListResponse } from "../schema";

import { ProductForm } from "./product-form";
import { ProductSearch } from "./product-search";

type Props = {
  initialData: ProductsListResponse;
  search: string;
};

export function ProductsList({ initialData, search }: Props) {
  const router = useRouter();

  const [products, setProducts] = useState(initialData.items);

  const [cursor, setCursor] = useState(initialData.nextCursor);

  const [isOpen, setIsOpen] = useState(false);

  const [editProduct, setEditProduct] = useState<Product | undefined>();

  const [removeProduct, setRemoveProduct] = useState<Product | null>(null);

  const [deleteError, setDeleteError] = useState("");

  const [loadError, setLoadError] = useState("");

  const [isDeleting, startDelete] = useTransition();

  const [isLoading, startLoading] = useTransition();

  // Open create modal

  function openCreate() {
    setEditProduct(undefined);
    setIsOpen(true);
  }

  // Open edit modal

  function openEdit(product: Product) {
    setEditProduct(product);
    setIsOpen(true);
  }

  // Close modal

  function closeModal() {
    setIsOpen(false);
    setEditProduct(undefined);
  }

  // Save product

  function handleSuccess(product: Product) {
    if (editProduct) {
      setProducts((prev) =>
        prev.map((item) => (item.id === product.id ? product : item)),
      );
    } else {
      setProducts((prev) => [
        product,
        ...prev.filter((item) => item.id !== product.id),
      ]);
    }

    closeModal();

    if (search) {
      router.replace("/products");
    }
  }

  // Delete product

  function handleDelete() {
    if (!removeProduct) return;

    const id = removeProduct.id;

    startDelete(async () => {
      setDeleteError("");

      try {
        const result = await deleteProduct(id);

        if (!result.success) {
          setDeleteError(result.message);
          return;
        }

        setProducts((prev) => prev.filter((item) => item.id !== id));

        setRemoveProduct(null);

        if (cursor === id) {
          router.refresh();
        }
      } catch {
        setDeleteError("Не удалось удалить товар");
      }
    });
  }

  // Load more

  function handleLoadMore() {
    if (!cursor || isLoading) return;

    startLoading(async () => {
      setLoadError("");

      try {
        const result = await loadMoreProducts(search, cursor);

        if (!result.success) {
          setLoadError(result.message);
          return;
        }

        setProducts((prev) => {
          const ids = new Set(prev.map((product) => product.id));

          const newProducts = result.data.items.filter(
            (product) => !ids.has(product.id),
          );

          return [...prev, ...newProducts];
        });

        setCursor(result.data.nextCursor);
      } catch {
        setLoadError("Не удалось загрузить товары");
      }
    });
  }

  return (
    <div className="space-y-5">
      {/* Назад */}

      <p className="eyebrow">Каталог</p>

      {/* Заголовок */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="section-title">Товары и остатки</h1>

        <button
          type="button"
          onClick={openCreate}
          className="flex h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-6 font-bold text-white transition hover:bg-blue-800"
        >
          <Plus size={22} />
          Новый товар
        </button>
      </div>

      {/* Поиск */}

      <div className="catalog-search">
        <ProductSearch search={search} />
        <p>
          Показано товаров <strong>{products.length}</strong>
        </p>
      </div>

      {/* Пустое состояние */}

      {products.length === 0 && (
        <div className="rounded-card bg-white px-5 py-16 text-center">
          <Image
            src="/warehouse/parcel.webp"
            alt=""
            width={76}
            height={80}
            unoptimized
            className="mx-auto"
          />

          <h2 className="mt-5 text-2xl font-bold">
            {search ? "Товары не найдены" : "Товаров пока нет"}
          </h2>

          <p className="mt-3 text-muted">
            {search
              ? "Попробуйте изменить поисковый запрос"
              : "Добавьте первый товар на склад"}
          </p>
        </div>
      )}

      {/* Список */}

      <div className="ledger catalog">
        {products.length > 0 && (
          <div className="ledger-head" aria-hidden>
            <span>Товар</span>
            <span>Склад</span>
            <span>Магазины</span>
            <span>Закупка</span>
            <span>Опт</span>
            <span>Розница</span>
            <span />
          </div>
        )}
        {products.map((product) => (
          <article key={product.id} className="ledger-row">
            <div className="row-main">
              {/* Информация */}

              <Link
                href={`/products/${product.id}`}
                className="flex min-w-0 flex-1 items-center gap-4"
              >
                <div className="monogram">
                  {product.name.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <h2 className="break-words text-lg font-bold transition hover:text-primary">
                    {product.name}
                  </h2>

                  <p className="mt-1 text-sm text-muted">
                    {product.code}

                    {product.color && ` · ${product.color}`}
                  </p>
                </div>
              </Link>

              {/* Остатки */}

              <div className="row-stock">
                <div>
                  <p className="text-sm text-muted">На складе</p>

                  <p
                    className={`mt-1 text-xl font-bold ${
                      product.warehouseQty === 0 ? "text-error" : "text-ink"
                    }`}
                  >
                    {formatQuantity(product.warehouseQty)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted">В магазинах</p>

                  <p className="mt-1 text-xl font-bold">
                    {formatQuantity(product.shopsQty)}
                  </p>
                </div>
              </div>

              {/* Кнопки */}

              <div className="row-tools flex gap-2">
                <button
                  type="button"
                  aria-label={`Изменить ${product.name}`}
                  onClick={() => openEdit(product)}
                  className="flex size-11 cursor-pointer items-center justify-center rounded-xl bg-background text-primary transition hover:bg-receipt"
                >
                  <Pencil size={20} />
                </button>

                <button
                  type="button"
                  aria-label={`Удалить ${product.name}`}
                  onClick={() => {
                    setDeleteError("");
                    setRemoveProduct(product);
                  }}
                  className="flex size-11 cursor-pointer items-center justify-center rounded-xl bg-red-50 text-error transition hover:bg-red-100"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>

            {/* Цены */}

            <div className="row-values">
              <div>
                <span className="text-muted">Обошлась </span>

                <span className="font-bold">
                  {product.lastUnitCost === null
                    ? "—"
                    : formatMoney(product.lastUnitCost)}
                </span>
              </div>

              <div>
                <span className="text-muted">Оптом </span>

                <span className="font-bold">
                  {formatMoney(product.wholesalePrice)}
                </span>
              </div>

              <div>
                <span className="text-muted">В магазине </span>

                <span className="font-bold text-primary">
                  {formatMoney(product.retailPrice)}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Ошибка пагинации */}

      {loadError && (
        <p role="alert" className="text-center text-error">
          {loadError}
        </p>
      )}

      {/* Пагинация */}

      {cursor && (
        <button
          type="button"
          disabled={isLoading}
          onClick={handleLoadMore}
          className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-white font-bold text-primary transition hover:bg-receipt/50 disabled:opacity-50"
        >
          {isLoading ? (
            <LoaderCircle size={22} className="animate-spin" />
          ) : (
            <ChevronDown size={22} />
          )}

          {isLoading
            ? "Загружаем..."
            : loadError
              ? "Повторить"
              : "Загрузить ещё"}
        </button>
      )}

      {/* Создание и редактирование */}

      {isOpen && (
        <ProductForm
          product={editProduct}
          onClose={closeModal}
          onSuccess={handleSuccess}
        />
      )}

      {/* Подтверждение удаления */}

      {removeProduct && (
        <Modal
          title="Удалить товар?"
          locked={isDeleting}
          onClose={() => setRemoveProduct(null)}
        >
          <div className="space-y-6">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-red-50">
              <Trash2 size={30} className="text-error" />
            </div>

            <p className="leading-relaxed text-muted">
              Вы действительно хотите удалить товар{" "}
              <strong className="text-ink">{removeProduct.name}</strong>?
            </p>

            {deleteError && (
              <p role="alert" className="rounded-xl bg-red-50 p-4 text-error">
                {deleteError}
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setRemoveProduct(null)}
                className="h-14 flex-1 cursor-pointer rounded-2xl bg-background font-semibold"
              >
                Отмена
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDelete}
                className="flex h-14 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-error font-bold text-white disabled:opacity-50"
              >
                {isDeleting && (
                  <LoaderCircle size={20} className="animate-spin" />
                )}

                {isDeleting ? "Удаляем..." : "Удалить"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
