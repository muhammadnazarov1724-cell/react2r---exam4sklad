"use client";

import { useRef, useState } from "react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  useForm,
  FormProvider,
  useWatch,
  type FieldPath,
} from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import type { Product } from "@/features/products";

import { formatMoney } from "@/shared/lib/format";

import { receiptInputSchema, type ReceiptInput } from "../schema";

import { createReceipt } from "../actions";

import { calculateReceipt } from "../lib/calculate-receipt";

import { ReceiptSteps } from "./receipt-steps";

import { ReceiptItems } from "./receipt-items";

import { ReceiptExpenses } from "./receipt-expenses";

import { ReceiptReview } from "./receipt-review";

type Props = {
  today: string;
};

export function ReceiptForm({ today }: Props) {
  const router = useRouter();

  const [step, setStep] = useState(1);

  const [products, setProducts] = useState<Record<string, Product>>({});

  const [saved, setSaved] = useState(false);

  const submittingRef = useRef(false);

  // React Hook Form

  const methods = useForm<ReceiptInput>({
    resolver: zodResolver(receiptInputSchema),

    shouldUnregister: false,

    defaultValues: {
      date: today,
      items: [],
      expenses: [],
    },
  });

  const {
    control,
    handleSubmit,
    trigger,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = methods;

  // Watch fields

  const items = useWatch({
    control,
    name: "items",
  });

  const expenses = useWatch({
    control,
    name: "expenses",
  });

  const date = useWatch({
    control,
    name: "date",
  });

  // Calculate

  const calculation = calculateReceipt(items, expenses);

  // Save selected product

  function handleProductAdded(product: Product) {
    setProducts((prev) => ({
      ...prev,
      [product.id]: product,
    }));
  }

  // Next step

  async function handleNext() {
    clearErrors("root");

    if (step === 1) {
      if (items.length === 0) {
        setError("root", {
          message: "Добавьте хотя бы один товар",
        });

        return;
      }

      const valid = await trigger(["date", "items"]);

      if (!valid) return;

      setStep(2);
    } else if (step === 2) {
      const valid = await trigger("expenses");

      if (!valid) return;

      setStep(3);
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Previous step

  function handleBack() {
    clearErrors("root");

    setStep((prev) => Math.max(prev - 1, 1));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Submit

  async function onSubmit(data: ReceiptInput) {
    if (step !== 3 || submittingRef.current) {
      return;
    }

    submittingRef.current = true;

    clearErrors("root");

    try {
      const result = await createReceipt(data);

      if (!result.success) {
        submittingRef.current = false;

        setError("root", {
          message: result.message,
        });

        if (result.fields?.length) {
          for (const field of result.fields) {
            if (
              field.path === "date" ||
              field.path === "items" ||
              field.path === "expenses" ||
              /^items\.\d+\.(productId|quantity|purchasePrice)$/.test(
                field.path,
              ) ||
              /^expenses\.\d+\.(name|amount)$/.test(field.path)
            ) {
              setError(field.path as FieldPath<ReceiptInput>, {
                message: field.message,
              });
            }
          }

          const hasItemsError = result.fields.some(
            (field) => field.path === "date" || field.path.startsWith("items"),
          );

          const hasExpensesError = result.fields.some((field) =>
            field.path.startsWith("expenses"),
          );

          if (hasItemsError) {
            setStep(1);
          } else if (hasExpensesError) {
            setStep(2);
          }
        }

        return;
      }

      setSaved(true);

      router.replace(`/receipts/${result.id}`);
    } catch {
      submittingRef.current = false;

      setError("root", {
        message:
          "Не удалось подтвердить сохранение. Проверьте список приходов перед повторной отправкой.",
      });
    }
  }

  const disabled = isSubmitting || saved;

  return (
    <FormProvider {...methods}>
      <div className="space-y-5">
        {/* Назад */}

        <p className="eyebrow">Приёмка</p>

        {/* Заголовок */}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="section-title">Новый приход</h1>

          <Link
            href="/receipts"
            className="font-semibold text-primary hover:underline"
          >
            Все приходы
          </Link>
        </div>

        {/* Шаги */}

        <div className="workflow">
          <div className="workflow-steps">
            <ReceiptSteps step={step} />
          </div>
          <div className="workflow-body">
            {/* Step 1 */}

            {step === 1 && (
              <ReceiptItems
                today={today}
                products={products}
                onProductAdded={handleProductAdded}
              />
            )}

            {/* Step 2 */}

            {step === 2 && <ReceiptExpenses />}

            {/* Step 3 */}

            {step === 3 && (
              <ReceiptReview
                date={date}
                products={products}
                expenses={expenses}
                calculation={calculation}
              />
            )}
          </div>
          <aside className="workflow-summary">
            {step !== 3 && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-primary p-6 text-white">
                <div>
                  <p className="text-white/80">Предварительный итог</p>

                  <p className="mt-2 font-display text-2xl font-bold">
                    {formatMoney(calculation.total)}
                  </p>
                </div>

                <div className="text-right">
                  <p>Позиций: {items.length}</p>

                  <p className="mt-1">
                    Количество: {calculation.totalQuantity} шт
                  </p>
                </div>
              </div>
            )}

            {/* Общая ошибка */}

            {errors.root?.message && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl bg-red-50 p-5 text-error"
              >
                <AlertCircle size={23} className="shrink-0" />

                <div>
                  <p className="font-semibold">{errors.root.message}</p>

                  {step === 3 && (
                    <Link
                      href="/receipts"
                      target="_blank"
                      className="mt-2 inline-block text-sm underline"
                    >
                      Проверить список приходов
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Кнопки навигации */}

            <div className="workflow-controls">
              {step === 1 ? (
                <Link
                  href="/receipts"
                  className="flex h-16 items-center justify-center rounded-2xl bg-white px-8 font-bold transition hover:bg-slate-100"
                >
                  Отмена
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={handleBack}
                  className="flex h-16 cursor-pointer items-center justify-center gap-3 rounded-2xl bg-white px-8 font-bold transition hover:bg-slate-100 disabled:opacity-50"
                >
                  <ArrowLeft size={22} />
                  Назад
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex h-16 flex-1 cursor-pointer items-center justify-center gap-3 rounded-2xl bg-primary px-5 font-bold text-white transition hover:bg-blue-800"
                >
                  {step === 1 ? "Дальше — расходы" : "Дальше — проверить"}

                  <ArrowRight size={23} />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={handleSubmit(onSubmit, (invalid) => {
                    if (invalid.items || invalid.date) {
                      setStep(1);
                    } else if (invalid.expenses) {
                      setStep(2);
                    }
                  })}
                  className="flex h-16 flex-1 cursor-pointer items-center justify-center gap-3 rounded-2xl bg-success px-5 font-bold text-green-950 transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {disabled ? (
                    <LoaderCircle size={24} className="animate-spin" />
                  ) : (
                    <Check size={24} />
                  )}

                  {disabled
                    ? "Сохраняем..."
                    : errors.root
                      ? "Повторить"
                      : "Всё верно — сохранить"}
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>
    </FormProvider>
  );
}
