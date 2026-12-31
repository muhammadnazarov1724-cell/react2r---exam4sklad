import type { Metadata } from "next";
import Link from "next/link";
import { StatusBanner } from "@/shared/ui/status-banner";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Страница не найдена — Склад Контроль",
};

export default function NotFound() {
  return (
    <main className="entry-screen grid min-h-dvh place-items-center px-4 py-8">
      <section className="status-card rounded-card bg-white">
        <StatusBanner>404</StatusBanner>
        <h1 className="text-balance font-display text-2xl font-bold sm:text-3xl">
          <span className="sr-only">Ошибка 404. </span>
          Страница не найдена
        </h1>
        <p className="mx-auto mt-4 max-w-sm leading-relaxed text-muted">
          Проверьте адрес или вернитесь на главную, чтобы выбрать нужный раздел.
        </p>

        <Link
          href="/"
          className="group mx-auto mt-8 flex min-h-field max-w-sm items-center justify-center gap-3 rounded-2xl bg-primary px-5 py-3 font-bold text-white shadow-lg shadow-primary/15 transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <ArrowLeft
            aria-hidden="true"
            size={21}
            className="transition-transform motion-safe:group-hover:-translate-x-1"
          />
          На главную
        </Link>
      </section>
    </main>
  );
}
