"use client";

import { useTransition } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Box,
  Package,
  RefreshCw,
  TriangleAlert,
  Warehouse,
} from "lucide-react";

type Props = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function AdminError({ retry }: Props) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="grid min-h-[70dvh] place-items-center py-6">
      <div className="relative isolate w-full max-w-xl overflow-hidden rounded-card bg-white px-5 py-10 text-center shadow-[0_10px_50px_rgba(31,68,209,0.07)] sm:px-12 sm:py-12">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-20 -z-10 size-48 rounded-full bg-receipt/30"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-24 -z-10 size-52 rounded-full bg-success/30"
        />

        <div
          aria-hidden="true"
          className="relative mx-auto mb-8 grid size-44 place-items-center rounded-full bg-receipt/25"
        >
          <div className="grid size-32 place-items-center rounded-full bg-receipt/60">
            <div className="grid size-24 -rotate-6 place-items-center rounded-[28px] bg-primary text-white shadow-lg shadow-primary/20">
              <Warehouse size={48} strokeWidth={1.6} />
            </div>
          </div>

          <div className="absolute bottom-5 right-4 grid size-14 rotate-12 place-items-center rounded-2xl border-4 border-white bg-warning shadow-sm">
            <TriangleAlert size={26} strokeWidth={2.2} />
          </div>

          <div className="absolute left-0 top-6 grid size-11 -rotate-12 place-items-center rounded-xl bg-success">
            <Package size={23} />
          </div>

          <div className="absolute right-2 top-2 grid size-9 rotate-12 place-items-center rounded-xl bg-order">
            <Box size={19} />
          </div>

          <div className="absolute bottom-6 left-4 size-3 rounded-full bg-warning" />
          <div className="absolute right-0 top-16 size-2 rounded-full bg-primary" />
        </div>

        <div role="alert">
          <h1 className="text-balance font-display text-2xl font-bold leading-snug sm:text-3xl">
            Не удалось загрузить данные
          </h1>
          <p className="mx-auto mt-4 max-w-sm leading-relaxed text-muted">
            Проверьте подключение к интернету и попробуйте ещё раз.
          </p>
        </div>

        <div className="mx-auto mt-8 flex max-w-sm flex-col gap-3">
          <button
            type="button"
            onClick={() => startTransition(() => retry())}
            disabled={isPending}
            className="flex min-h-field cursor-pointer items-center justify-center gap-3 rounded-2xl bg-primary px-4 py-3 font-bold text-white shadow-lg shadow-primary/15 transition hover:bg-blue-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <RefreshCw
              aria-hidden="true"
              size={21}
              className={isPending ? "motion-safe:animate-spin" : ""}
            />
            {isPending ? "Загружаем..." : "Попробовать ещё раз"}
          </button>

          <Link
            href="/"
            className="group flex min-h-field items-center justify-center gap-3 rounded-2xl bg-background font-semibold transition hover:bg-receipt/50"
          >
            <ArrowLeft
              aria-hidden="true"
              size={21}
              className="transition-transform motion-safe:group-hover:-translate-x-1"
            />
            На главную
          </Link>
        </div>

        <div className="mt-10 flex items-center justify-center gap-2 text-primary">
          <Warehouse aria-hidden="true" size={17} />
          <p className="font-display text-xs font-semibold">
            <span className="text-muted">Склад</span> Контроль
          </p>
        </div>
      </div>
    </div>
  );
}
