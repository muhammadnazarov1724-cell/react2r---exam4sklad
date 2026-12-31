"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  Store,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Package,
  TrendingUp,
  LoaderCircle,
  TriangleAlert,
} from "lucide-react";

import { Modal } from "@/shared/ui/modal";

import { formatMoney, formatQuantity } from "@/shared/lib/format";

import { deleteShop } from "../actions";
import { ShopForm } from "./shop-form";

import type { Shop } from "../schema";

type Props = {
  shops: Shop[];
};

export function ShopsList({ shops }: Props) {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);

  const [editShop, setEditShop] = useState<Shop | null>(null);

  const [removeShop, setRemoveShop] = useState<Shop | null>(null);

  const [deleteError, setDeleteError] = useState("");

  const [isDeleting, startTransition] = useTransition();

  // Create

  function openCreate() {
    setEditShop(null);
    setIsOpen(true);
  }

  // Edit

  function openEdit(shop: Shop) {
    setEditShop(shop);
    setIsOpen(true);
  }

  // Close

  function closeForm() {
    setEditShop(null);
    setIsOpen(false);
  }

  // Success

  function handleSuccess() {
    closeForm();
    router.refresh();
  }

  // Delete

  function handleDelete() {
    if (!removeShop) return;

    const id = removeShop.id;

    startTransition(async () => {
      setDeleteError("");

      try {
        const result = await deleteShop(id);

        if (!result.success) {
          setDeleteError(result.message);
          return;
        }

        setRemoveShop(null);
        router.refresh();
      } catch {
        setDeleteError("Не удалось удалить магазин");
      }
    });
  }

  return (
    <div className="space-y-6">
      <p className="eyebrow">Торговая сеть</p>

      {/* Заголовок */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="section-title">Магазины и кассиры</h1>

        <button
          type="button"
          onClick={openCreate}
          className="flex h-14 cursor-pointer items-center gap-2 rounded-2xl bg-primary px-5 font-bold text-white"
        >
          <Plus size={21} />
          Новый магазин
        </button>
      </div>

      {/* Количество */}

      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold">Магазины</h2>

        <span className="rounded-lg bg-receipt px-3 py-1 text-sm font-bold text-primary">
          {shops.length}
        </span>
      </div>

      {/* Пустое состояние */}

      {shops.length === 0 && (
        <div className="rounded-card bg-white p-12 text-center">
          <Store size={48} className="mx-auto text-primary" />

          <h2 className="mt-5 text-xl font-bold">Магазинов пока нет</h2>

          <p className="mt-2 text-muted">
            Создайте первый магазин для передачи товаров
          </p>
        </div>
      )}

      {/* Список магазинов */}

      <div className="grid gap-5 xl:grid-cols-2">
        {shops.map((shop) => (
          <article
            key={shop.id}
            className="rounded-card bg-white p-5 transition duration-300 motion-safe:hover:-translate-y-1 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-receipt text-primary">
                  <Store size={28} />
                </div>

                <div className="min-w-0">
                  <h2 className="text-lg font-extrabold">{shop.name}</h2>

                  <div className="mt-1 flex items-center gap-1 text-sm text-muted">
                    <MapPin size={15} className="shrink-0" />

                    <span>{shop.address || "Адрес не указан"}</span>
                  </div>
                </div>
              </div>

              {/* Действия */}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(shop)}
                  aria-label={`Изменить ${shop.name}`}
                  className="grid size-10 cursor-pointer place-items-center rounded-xl bg-background text-primary hover:bg-receipt"
                >
                  <Pencil size={18} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDeleteError("");
                    setRemoveShop(shop);
                  }}
                  aria-label={`Удалить ${shop.name}`}
                  className="grid size-10 cursor-pointer place-items-center rounded-xl bg-red-50 text-error hover:bg-red-100"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>

            {/* Статистика */}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-background p-4">
                <Package size={22} className="text-primary" />

                <p className="mt-3 text-sm text-muted">Остаток товаров</p>

                <p className="mt-1 text-xl font-extrabold">
                  {formatQuantity(shop.stockQty)}
                </p>
              </div>

              <div className="rounded-2xl bg-success/60 p-4">
                <TrendingUp size={22} className="text-green-800" />

                <p className="mt-3 text-sm text-green-900">Выручка за месяц</p>

                <p className="mt-1 text-xl font-extrabold text-green-900">
                  {formatMoney(shop.monthIncome)}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Create / Edit modal */}

      {isOpen && (
        <ShopForm
          shop={editShop ?? undefined}
          onClose={closeForm}
          onSuccess={handleSuccess}
        />
      )}

      {/* Delete modal */}

      {removeShop && (
        <Modal
          title="Удалить магазин?"
          onClose={() => setRemoveShop(null)}
          locked={isDeleting}
        >
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-2xl bg-warning/30 p-4">
              <TriangleAlert size={23} className="shrink-0" />

              <p>
                Магазин «{removeShop.name}» будет удалён или скрыт из списка,
                если у него есть история операций.
              </p>
            </div>

            {deleteError && (
              <p role="alert" className="rounded-xl bg-red-50 p-4 text-error">
                {deleteError}
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setRemoveShop(null)}
                className="h-14 flex-1 cursor-pointer rounded-2xl bg-background font-bold disabled:opacity-50"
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
                  <LoaderCircle size={19} className="animate-spin" />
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
