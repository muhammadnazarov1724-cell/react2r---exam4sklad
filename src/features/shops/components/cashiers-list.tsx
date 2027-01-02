"use client";

import { useState, useTransition } from "react";

import { Modal } from "@/shared/ui/modal";

import { setCashierActive } from "../actions";

import type { Cashier, Shop } from "../schema";

import { CashierForm } from "./cashier-form";

type Props = {
  shops: Shop[];
  cashiers: Cashier[];
};

export function CashiersList({ shops, cashiers }: Props) {
  const [open, setOpen] = useState(false);

  const [selected, setSelected] = useState<Cashier | null>(null);

  const [target, setTarget] = useState<Cashier | null>(null);

  const [error, setError] = useState("");

  const [pending, startTransition] = useTransition();

  // Open form

  function showForm(cashier: Cashier | null) {
    setSelected(cashier);
    setOpen(true);
  }

  // Confirm status change

  function confirm() {
    if (!target) return;

    startTransition(async () => {
      setError("");

      try {
        const result = await setCashierActive(target.id, !target.isActive);

        if (result.success) {
          setTarget(null);
        } else {
          setError(result.message);
        }
      } catch {
        setError("Не удалось связаться с сервером");
      }
    });
  }

  return (
    <section className="mt-8 space-y-4">
      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Кассиры · {cashiers.length}</h2>

        <button
          className="rounded-xl bg-primary px-4 py-3 text-white disabled:opacity-50"
          disabled={!shops.length}
          onClick={() => showForm(null)}
        >
          + Новый кассир
        </button>
      </div>

      {/* No shops */}

      {!shops.length && <p>Сначала создайте магазин</p>}

      {/* Empty state */}

      {!cashiers.length && <p className="text-muted">Кассиров пока нет</p>}

      {/* Cashiers list */}

      <div className="divide-y divide-slate-100 rounded-card bg-white">
        {cashiers.map((c) => (
          <article key={c.id} className="flex flex-wrap items-center gap-4 p-5">
            {/* Information */}

            <div className="mr-auto">
              <strong>{c.name}</strong>

              <p className="text-sm text-muted">
                {c.login} · {c.shop.name}
              </p>
            </div>

            {/* Status */}

            <span className={c.isActive ? "text-green-800" : "text-muted"}>
              {c.isActive ? "Активен" : "Отключён"}
            </span>

            {/* Edit */}

            <button
              className="rounded-xl bg-receipt px-3 py-2 text-primary"
              onClick={() => showForm(c)}
            >
              Изменить
            </button>

            {/* Enable / Disable */}

            <button
              className="rounded-xl bg-background px-3 py-2"
              onClick={() => {
                setError("");
                setTarget(c);
              }}
            >
              {c.isActive ? "Отключить" : "Включить"}
            </button>
          </article>
        ))}
      </div>

      {/* Create / Edit modal */}

      {open && (
        <CashierForm
          shops={shops}
          cashier={selected}
          onClose={() => setOpen(false)}
        />
      )}

      {/* Confirm modal */}

      {target && (
        <Modal
          title={target.isActive ? "Отключить кассира?" : "Включить кассира?"}
          locked={pending}
          onClose={() => setTarget(null)}
        >
          <p>
            {target.name} · {target.shop.name}
          </p>

          {target.isActive && <p>Кассир сразу потеряет доступ к кассе.</p>}

          {error && (
            <p role="alert" className="text-error">
              {error}
            </p>
          )}

          <div className="mt-5 flex gap-3">
            <button
              className="flex-1 rounded-xl bg-background p-3"
              disabled={pending}
              onClick={() => setTarget(null)}
            >
              Отмена
            </button>

            <button
              className="flex-1 rounded-xl bg-primary p-3 text-white"
              disabled={pending}
              onClick={confirm}
            >
              {pending ? "Сохраняем…" : "Подтвердить"}
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
