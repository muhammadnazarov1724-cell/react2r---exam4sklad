"use client";

import { useState, useTransition } from "react";

import {
  History,
  ArrowDownLeft,
  ArrowUpRight,
  ShoppingCart,
  Truck,
  Undo2,
  LoaderCircle,
  ChevronDown,
} from "lucide-react";

import { formatDate, formatQuantity } from "@/shared/lib/format";

import { loadMoreMovements } from "../actions";

import type { Movement, MovementsListResponse } from "../schema";

type Props = {
  productId: string;
  initialData: MovementsListResponse;
};

const movementConfig = {
  RECEIPT: {
    title: "Приход",
    icon: ArrowDownLeft,
    color: "bg-success text-green-800",
  },

  TRANSFER: {
    title: "Передача",
    icon: Truck,
    color: "bg-receipt text-primary",
  },

  ORDER: {
    title: "Отправка оптовику",
    icon: ArrowUpRight,
    color: "bg-orange-100 text-orange-700",
  },

  SALE: {
    title: "Продажа",
    icon: ShoppingCart,
    color: "bg-purple-100 text-purple-700",
  },

  RETURN: {
    title: "Возврат",
    icon: Undo2,
    color: "bg-yellow-100 text-yellow-800",
  },
};

function getMovementTitle(movement: Movement) {
  const title = movementConfig[movement.type].title;

  switch (movement.type) {
    case "TRANSFER":
    case "ORDER":
      return movement.to ? `${title} → ${movement.to}` : title;

    case "SALE":
      return movement.from ? `${title} · ${movement.from}` : title;

    case "RETURN":
      return movement.to ? `${title} → ${movement.to}` : title;

    default:
      return title;
  }
}

export function ProductMovements({ productId, initialData }: Props) {
  const [movements, setMovements] = useState(initialData.items);

  const [cursor, setCursor] = useState(initialData.nextCursor);

  const [error, setError] = useState("");

  const [isPending, startTransition] = useTransition();

  function handleLoadMore() {
    if (!cursor || isPending) return;

    startTransition(async () => {
      setError("");

      try {
        const result = await loadMoreMovements(productId, cursor);

        if (!result.success) {
          setError(result.message);
          return;
        }

        setMovements((prev) => [...prev, ...result.data.items]);

        setCursor(result.data.nextCursor);
      } catch {
        setError("Не удалось загрузить историю");
      }
    });
  }

  return (
    <section className="rounded-card bg-white p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <History size={25} className="text-primary" />

        <h2 className="text-2xl font-bold">Что было с товаром</h2>
      </div>

      {movements.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-muted">
          <History size={36} />

          <p className="mt-4">История движения пока пуста</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {movements.map((movement) => {
            const config = movementConfig[movement.type];

            const Icon = config.icon;

            const isIncome =
              movement.type === "RECEIPT" || movement.type === "RETURN";

            return (
              <div
                key={movement.id}
                className="flex items-center justify-between gap-4 py-5"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div
                    className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${config.color}`}
                  >
                    <Icon size={23} />
                  </div>

                  <div className="min-w-0">
                    <p className="break-words font-bold">
                      {getMovementTitle(movement)}
                    </p>

                    <p className="mt-1 text-sm text-muted">
                      {formatDate(movement.createdAt)}
                      {" · "}
                      {movement.batchNumber}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 text-lg font-bold ${
                    isIncome ? "text-green-700" : "text-error"
                  }`}
                >
                  {isIncome ? "+" : "−"}

                  {formatQuantity(Math.abs(movement.quantity))}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 text-center text-error">
          {error}
        </p>
      )}

      {cursor && (
        <button
          type="button"
          disabled={isPending}
          onClick={handleLoadMore}
          className="mt-5 flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-background font-bold text-primary transition hover:bg-receipt/50 disabled:opacity-50"
        >
          {isPending ? (
            <LoaderCircle size={22} className="animate-spin" />
          ) : (
            <ChevronDown size={22} />
          )}

          {isPending ? "Загружаем..." : error ? "Повторить" : "Загрузить ещё"}
        </button>
      )}
    </section>
  );
}
