"use client";
import { useRef, useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/shared/ui/modal";
import { formatMoney } from "@/shared/lib/format";
import { amountSchema, type Wholesaler } from "../schema";
import { submitWholesaler } from "../actions";

// Search

export function Search({ initial }: { initial: string }) {
  const router = useRouter();

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) {
        clearTimeout(timer.current);
      }
    };
  }, []);

  return (
    <input
      type="search"
      aria-label="Поиск оптовика"
      placeholder="Найти оптовика"
      className="w-full rounded-2xl bg-white p-4"
      maxLength={100}
      defaultValue={initial}
      onChange={(event) => {
        const value = event.currentTarget.value.trim();

        if (timer.current !== null) {
          clearTimeout(timer.current);
        }

        timer.current = setTimeout(() => {
          const query = value ? "?search=" + encodeURIComponent(value) : "";

          router.replace("/wholesalers" + query, { scroll: false });
        }, 300);
      }}
    />
  );
}

// Modal titles

const titles = {
  create: "Новый оптовик",
  edit: "Изменить контакты",
  pay: "Внести оплату",
  delete: "Удалить",
};

// Form fields

const fields = [
  ["name", "Имя", 120],
  ["phone", "Телефон", 30],
  ["shopName", "Магазин", 200],
  ["city", "Город", 200],
  ["address", "Адрес", 200],
] as const;

// Controls

export function Controls({ person }: { person?: Wholesaler }) {
  const [mode, setMode] = useState<keyof typeof titles | null>(null);

  const [error, setError] = useState("");

  const [pending, start] = useTransition();

  const lock = useRef(false);

  // Styles

  const input = "mt-1 w-full rounded-xl border border-slate-200 p-3";

  const button =
    "rounded-xl bg-primary px-4 py-3 text-white disabled:opacity-50";

  // Close modal

  function close() {
    setMode(null);

    setError("");
  }

  // Submit form

  function submit(form: FormData) {
    if (!mode || lock.current) {
      return;
    }

    // Check payment

    if (mode === "pay" && person) {
      const amount = amountSchema.safeParse(form.get("amount"));

      if (!amount.success || amount.data > person.debt) {
        setError(
          "Введите положительную сумму до размера долга, максимум два знака после запятой",
        );

        return;
      }
    }

    lock.current = true;

    setError("");

    start(async () => {
      try {
        const message = await submitWholesaler(mode, person?.id ?? "", form);

        if (message) {
          setError(message);
        } else {
          close();
        }
      } finally {
        lock.current = false;
      }
    });
  }

  return (
    <div className="flex flex-wrap gap-3">
      {/* Action buttons */}

      {person ? (
        <>
          <button
            className={button}
            disabled={person.debt <= 0}
            onClick={() => setMode("pay")}
          >
            Внести оплату
          </button>

          <button className="text-primary" onClick={() => setMode("edit")}>
            Изменить контакты
          </button>

          <button className="text-error" onClick={() => setMode("delete")}>
            Удалить
          </button>
        </>
      ) : (
        <button className={button} onClick={() => setMode("create")}>
          + Новый оптовик
        </button>
      )}

      {/* Modal */}

      {mode && (
        <Modal title={titles[mode]} onClose={close} locked={pending}>
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();

              submit(new FormData(event.currentTarget));
            }}
          >
            <fieldset disabled={pending} className="space-y-3">
              {/* Delete */}

              {mode === "delete" ? (
                <p>
                  Удалить оптовика «{person?.name}»? Это действие нельзя
                  отменить.
                </p>
              ) : mode === "pay" ? (
                /* Payment */

                <label>
                  Сумма ($) · Долг {formatMoney(person?.debt ?? 0)}
                  <input
                    className={input}
                    name="amount"
                    inputMode="decimal"
                    required
                  />
                </label>
              ) : (
                /* Create and edit */

                fields.map(([name, label, max]) => (
                  <label key={name} className="block">
                    {label}

                    <input
                      className={input}
                      name={name}
                      maxLength={max}
                      required={name === "name" || name === "phone"}
                      defaultValue={person?.[name] ?? ""}
                    />
                  </label>
                ))
              )}
            </fieldset>

            {/* Error */}

            {error && (
              <p role="alert" className="text-error">
                {error}
              </p>
            )}

            {/* Submit */}

            <button disabled={pending} className={button} type="submit">
              {pending
                ? "Подождите…"
                : mode === "delete" || mode === "pay"
                  ? titles[mode]
                  : "Сохранить"}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
