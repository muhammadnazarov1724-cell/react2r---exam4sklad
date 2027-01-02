"use client";

import { useRef, useState, type FormEvent } from "react";

import { formatMoney } from "@/shared/lib/format";

import { sendOrder } from "../actions";

import type { Catalog, Receipt } from "../schema";

// Props

type Props = {
  token: string;

  catalog: Catalog;
};

// Component

export function OrderForm({ token, catalog }: Props) {
  // Cart

  const [qty, setQty] = useState<Record<string, number>>({});

  // Loading

  const [pending, setPending] = useState(false);

  // Form error

  const [error, setError] = useState("");

  // Link error

  const [problem, setProblem] = useState("");

  // Successful order

  const [receipt, setReceipt] = useState<Receipt | null>(null);

  // Prevent double submit

  const lock = useRef(false);

  // Selected products

  const selected = catalog.items.filter((p) => qty[p.productId] > 0);

  // Calculate total

  const cents = selected.reduce(
    (sum, p) => sum + Math.round(p.price * 100) * qty[p.productId],
    0,
  );

  // Change quantity

  function change(id: string, n: number) {
    if (!Number.isInteger(n) || n < 0 || n > 1000000) {
      return;
    }

    setQty((prev) => ({
      ...prev,

      [id]: n,
    }));
  }

  // Submit order

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (lock.current || !selected.length) {
      return;
    }

    const data = new FormData(event.currentTarget);

    lock.current = true;

    setPending(true);

    setError("");

    try {
      const result = await sendOrder(token, {
        name: String(data.get("name") ?? ""),

        phone: String(data.get("phone") ?? ""),

        items: selected.map(({ productId }) => ({
          productId,

          quantity: qty[productId],
        })),
      });

      // Result

      if (result.receipt) {
        setReceipt(result.receipt);
      } else if (result.problem) {
        setProblem(result.problem);
      } else {
        setError(result.error ?? "Проверьте данные заказа");
      }
    } catch {
      setError("Нет подтверждения. Уточните у продавца, получен ли заказ.");
    } finally {
      lock.current = false;

      setPending(false);
    }
  }

  // Expired or disabled link

  if (problem) {
    return (
      <p role="alert" className="rounded-card bg-white p-6">
        {problem}. Попросите новую ссылку.
      </p>
    );
  }

  // Success screen

  if (receipt) {
    return (
      <section role="status" className="rounded-card bg-success p-7">
        <h1 className="section-title">Заказ отправлен</h1>

        <p className="mt-4">
          Заказ {receipt.number}
          {" · "}
          {formatMoney(receipt.total)}
        </p>
      </section>
    );
  }

  // Styles

  const field = "mt-2 w-full rounded-xl border border-slate-200 p-3";

  const step =
    "size-11 rounded-xl bg-receipt text-xl text-primary disabled:opacity-40";

  // UI

  return (
    <form onSubmit={submit}>
      <fieldset
        disabled={pending}
        className="grid min-w-0 gap-5 lg:grid-cols-[1fr_340px]"
      >
        {/* Products catalog */}

        <div className="min-w-0 space-y-3">
          <h1 className="section-title">Выберите товары</h1>

          {catalog.items.map((p) => {
            const id = p.productId;

            const n = qty[id] ?? 0;

            return (
              <article
                key={id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-white p-5"
              >
                {/* Product information */}

                <div className="min-w-0">
                  <h2 className="wrap-anywhere font-bold">
                    {p.name}

                    {p.color && " · " + p.color}
                  </h2>

                  <p className="text-primary">{formatMoney(p.price)} / шт</p>
                </div>

                {/* Quantity controls */}

                <div className="flex items-center gap-2">
                  {/* Minus */}

                  <button
                    type="button"
                    className={step}
                    disabled={!n}
                    aria-label={"Убавить " + p.name}
                    onClick={() => change(id, n - 1)}
                  >
                    −
                  </button>

                  {/* Quantity */}

                  <input
                    aria-label={"Количество " + p.name}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={1000000}
                    step={1}
                    className="w-24 rounded-xl border border-slate-200 py-2 text-center"
                    value={n || ""}
                    placeholder="0"
                    onChange={(e) => change(id, Number(e.currentTarget.value))}
                  />

                  {/* Plus */}

                  <button
                    type="button"
                    className={step}
                    disabled={n >= 1000000}
                    aria-label={"Добавить " + p.name}
                    onClick={() => change(id, n + 1)}
                  >
                    +
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Cart */}

        <section className="space-y-4 self-start rounded-card bg-white p-5">
          <h2 className="text-xl font-bold">Ваш заказ</h2>

          {/* Empty cart */}

          {!selected.length && (
            <p className="text-muted">Добавьте товар кнопкой +</p>
          )}

          {/* Cart items */}

          {selected.map((p) => (
            <p key={p.productId} className="wrap-anywhere">
              {p.name} × {qty[p.productId]}
              {" · "}
              {formatMoney(p.price * qty[p.productId])}
            </p>
          ))}

          {/* Total */}

          <p
            aria-live="polite"
            className="rounded-xl bg-receipt p-4 text-lg font-bold text-primary"
          >
            Итого {formatMoney(cents / 100)}
          </p>

          {/* Name */}

          <label className="block">
            Ваше имя
            <input
              className={field}
              name="name"
              autoComplete="name"
              maxLength={120}
              required
            />
          </label>

          {/* Phone */}

          <label className="block">
            Телефон
            <input
              className={field}
              name="phone"
              type="tel"
              autoComplete="tel"
              pattern="[+]992[0-9]{9}"
              placeholder="+992901234567"
              title="+992 и 9 цифр без пробелов"
              required
            />
          </label>

          {/* Error */}

          {error && (
            <p role="alert" className="text-error">
              {error}
            </p>
          )}

          {/* Submit */}

          <button
            type="submit"
            disabled={pending || !selected.length}
            className="w-full rounded-xl bg-primary p-4 font-bold text-white disabled:opacity-50"
          >
            {pending ? "Отправляем…" : "Отправить заказ"}
          </button>
        </section>
      </fieldset>
    </form>
  );
}
