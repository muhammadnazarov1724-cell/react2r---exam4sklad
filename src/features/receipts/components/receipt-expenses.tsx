"use client";

import {
  useFieldArray,
  useFormContext,
  useWatch,
} from "react-hook-form";

import {
  Plus,
  Trash2,
  Truck,
  Info,
  Package,
} from "lucide-react";

import { formatMoney } from "@/shared/lib/format";

import type { ReceiptInput } from "../schema";

const inputStyle =
  "mt-2 h-14 w-full rounded-2xl border border-slate-200 bg-background px-4 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10 aria-invalid:border-error";

export function ReceiptExpenses() {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<ReceiptInput>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "expenses",
  });

  const expenses = useWatch({
    control,
    name: "expenses",
  });

  const totalExpenses = expenses.reduce(
    (sum, expense) =>
      sum + (expense.amount || 0),
    0
  );

  function addExpense(name: string) {
    if (fields.length >= 20) return;

    append({
      name,
      amount: 0,
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">
          Сколько потратили на доставку и другое?
        </h2>

        <p className="mt-3 leading-relaxed text-muted">
          Эти деньги разделятся между товарами.
          Так будет видно, во сколько обошлась каждая штука.
        </p>
      </div>

      {/* Быстрое добавление */}

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          disabled={
            fields.length >= 20 ||
            expenses.some(
              (expense) =>
                expense.name === "Карго (доставка)"
            )
          }
          onClick={() => addExpense("Карго (доставка)")}
          className="flex h-16 cursor-pointer items-center justify-center gap-3 rounded-2xl bg-receipt font-bold text-primary transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Truck size={24} />

          Карго (доставка)
        </button>

        <button
          type="button"
          disabled={
            fields.length >= 20 ||
            expenses.some(
              (expense) =>
                expense.name === "Погрузка-разгрузка"
            )
          }
          onClick={() => addExpense("Погрузка-разгрузка")}
          className="flex h-16 cursor-pointer items-center justify-center gap-3 rounded-2xl bg-success font-bold transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Package size={24} />

          Погрузка-разгрузка
        </button>
      </div>

      {/* Список расходов */}

      {fields.map((field, index) => (
        <div
          key={field.id}
          className="rounded-card bg-white p-5 sm:p-6"
        >
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-bold">
              Расход №{index + 1}
            </h3>

            <button
              type="button"
              onClick={() => remove(index)}
              aria-label={`Удалить расход ${index + 1}`}
              className="flex size-10 cursor-pointer items-center justify-center rounded-xl bg-red-50 text-error hover:bg-red-100"
            >
              <Trash2 size={20} />
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Название расхода */}

            <div>
              <label
                htmlFor={`expense-name-${index}`}
                className="font-semibold"
              >
                Название расхода
              </label>

              <input
                id={`expense-name-${index}`}
                placeholder="Например, упаковка"
                className={inputStyle}
                aria-invalid={
                  !!errors.expenses?.[index]?.name
                }
                {...register(`expenses.${index}.name`)}
              />

              {errors.expenses?.[index]?.name && (
                <p className="mt-2 text-sm text-error">
                  {errors.expenses[index]?.name?.message}
                </p>
              )}
            </div>

            {/* Сумма */}

            <div>
              <label
                htmlFor={`expense-amount-${index}`}
                className="font-semibold"
              >
                Сумма, $
              </label>

              <input
                id={`expense-amount-${index}`}
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                className={inputStyle}
                aria-invalid={
                  !!errors.expenses?.[index]?.amount
                }
                {...register(
                  `expenses.${index}.amount`,
                  {
                    valueAsNumber: true,
                  }
                )}
              />

              {errors.expenses?.[index]?.amount && (
                <p className="mt-2 text-sm text-error">
                  {errors.expenses[index]?.amount?.message}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}

      {fields.length === 0 && (
        <div className="rounded-card border-2 border-dashed border-slate-300 p-8 text-center">
          <Truck
            size={40}
            className="mx-auto text-muted"
          />

          <p className="mt-4 font-bold">
            Расходов пока нет
          </p>

          <p className="mt-2 text-sm text-muted">
            Если дополнительных расходов не было,
            переходите к проверке.
          </p>
        </div>
      )}

      {/* Добавление другого расхода */}

      <button
        type="button"
        disabled={fields.length >= 20}
        onClick={() => addExpense("")}
        className="flex h-16 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/30 bg-white font-bold text-primary transition hover:bg-receipt/30 disabled:opacity-50"
      >
        <Plus size={23} />

        Другой расход
      </button>

      {/* Итог расходов */}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-white p-6">
        <p className="text-lg font-semibold">
          Всего расходов
        </p>

        <p className="font-display text-2xl font-bold text-primary">
          {formatMoney(totalExpenses)}
        </p>
      </div>

      {/* Информация */}

      <div className="flex items-start gap-4 rounded-card bg-receipt/50 p-6">
        <Info
          size={25}
          className="shrink-0 text-primary"
        />

        <div>
          <p className="font-bold">
            Как распределяются расходы?
          </p>

          <p className="mt-2 text-muted">
            Расходы распределяются пропорционально
            сумме закупки каждой позиции.
          </p>
        </div>
      </div>
    </div>
  );
}