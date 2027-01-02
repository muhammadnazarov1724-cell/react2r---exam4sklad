"use client";

import { useState, useTransition } from "react";

import { ReceiptProductSearch } from "@/features/receipts/components/receipt-product-search";

import { createLink, getRecipients } from "../actions";

import { CopyLink } from "./link-card";

// Types

type People = Awaited<ReturnType<typeof getRecipients>>;

type Row = {
  id: string;
  name: string;
  price: string;
};

// Component

export function LinkForm({ initial }: { initial: People }) {
  const [open, setOpen] = useState(false);

  const [people, setPeople] = useState(initial);

  const [rows, setRows] = useState<Row[]>([]);

  const [error, setError] = useState("");

  const [token, setToken] = useState("");

  const [pending, start] = useTransition();

  // Styles

  const button =
    "rounded-xl bg-primary px-5 py-3 font-bold text-white disabled:opacity-50";

  const field = "mt-1 w-full rounded-xl border border-slate-200 p-3";

  // Load more wholesalers

  function more() {
    const cursor = people.nextCursor;

    if (!cursor) return;

    setError("");

    start(async () => {
      try {
        const next = await getRecipients(cursor);

        setPeople({
          items: [...people.items, ...next.items],

          nextCursor: next.nextCursor,
        });
      } catch {
        setError(
          "Не удалось загрузить оптовиков. Нажмите «Ещё оптовики» повторно.",
        );
      }
    });
  }

  // Submit form

  function submit(form: FormData) {
    if (pending) return;

    const id = String(form.get("recipient") || "");

    const date = String(form.get("expires") || "");

    // Prepare products

    const items = rows.map((row) => ({
      productId: row.id,

      price: Number(row.price.replace(",", ".")),
    }));

    // Validate prices

    if (
      rows.some((row) => !/^\d+([.,]\d{1,2})?$/.test(row.price.trim())) ||
      items.some((item) => item.price <= 0 || item.price > 1000000)
    ) {
      setError("Введите цены от 0,01 до 1 000 000 с точностью до сотых");

      return;
    }

    setError("");

    // Create link

    start(async () => {
      const result = await createLink({
        wholesalerId: id || undefined,

        expiresAt: date ? new Date(date).toISOString() : undefined,

        items,
      });

      if (!result.link) {
        setError(result.error);

        return;
      }

      // Success

      setToken(result.link.token);

      setRows([]);

      setOpen(false);
    });
  }

  // Closed form

  if (!open) {
    return (
      <div className="space-y-3">
        <button
          className={button}
          onClick={() => {
            setToken("");

            setOpen(true);
          }}
        >
          + Новая ссылка
        </button>

        {token && (
          <div className="rounded-card bg-success p-4">
            Ссылка создана
            <CopyLink token={token} />
          </div>
        )}
      </div>
    );
  }

  // Open form

  return (
    <form
      className="rounded-card bg-white p-5"
      onSubmit={(event) => {
        event.preventDefault();

        submit(new FormData(event.currentTarget));
      }}
    >
      <fieldset disabled={pending} className="space-y-4">
        {/* Wholesaler */}

        <label className="block">
          Оптовик
          <select name="recipient" className={field}>
            <option value="">Без имени</option>

            {people.items.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · {p.phone}
              </option>
            ))}
          </select>
        </label>

        {/* Load more */}

        {people.nextCursor && (
          <button type="button" className="text-primary" onClick={more}>
            Ещё оптовики
          </button>
        )}

        {/* Expiration date */}

        <label className="block">
          Действует до (местное время, можно оставить пустым)
          <input name="expires" type="datetime-local" className={field} />
        </label>

        {/* Product search */}

        {rows.length < 200 && (
          <ReceiptProductSearch
            transferMode
            selectedIds={rows.map((row) => row.id)}
            onSelect={(p) =>
              setRows((prev) => [
                ...prev,
                {
                  id: p.id,

                  name: p.name,

                  price: String(p.wholesalePrice),
                },
              ])
            }
          />
        )}

        {/* Selected products */}

        {rows.map((row) => (
          <div key={row.id} className="flex items-end gap-3">
            <label className="flex-1">
              {row.name} · Цена ($)
              <input
                required
                inputMode="decimal"
                className={field}
                value={row.price}
                onChange={(event) => {
                  const price = event.currentTarget.value;

                  setRows((prev) =>
                    prev.map((r) => (r.id === row.id ? { ...r, price } : r)),
                  );
                }}
              />
            </label>

            {/* Remove product */}

            <button
              type="button"
              className="p-3 text-error"
              onClick={() =>
                setRows((prev) => prev.filter((r) => r.id !== row.id))
              }
            >
              Убрать
            </button>
          </div>
        ))}

        {/* Error */}

        {error && (
          <p role="alert" className="text-error">
            {error}
          </p>
        )}

        {/* Submit */}

        <button
          className={button}
          disabled={pending || !rows.length}
          type="submit"
        >
          {pending ? "Подождите…" : "Создать ссылку"}
        </button>

        {/* Cancel */}

        <button
          type="button"
          className="ml-4"
          onClick={() => {
            setOpen(false);

            setRows([]);

            setError("");
          }}
        >
          Отмена
        </button>
      </fieldset>
    </form>
  );
}
