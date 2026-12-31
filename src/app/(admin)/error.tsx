"use client";

import { StatusBanner } from "@/shared/ui/status-banner";
import { useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw, TriangleAlert } from "lucide-react";

type Props = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function AdminError({ retry }: Props) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="grid min-h-[70dvh] place-items-center py-6">
      <div className="status-card rounded-card bg-white">
        <StatusBanner>
          <TriangleAlert size={54} />
        </StatusBanner>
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
      </div>
    </div>
  );
}
