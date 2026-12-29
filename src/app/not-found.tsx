import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Box, PackageSearch, Warehouse } from "lucide-react";

export const metadata: Metadata = {
  title: "Страница не найдена — Склад Контроль",
};

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-8">
      <section className="relative isolate w-full max-w-xl overflow-hidden rounded-card bg-white px-5 py-10 text-center shadow-[0_10px_50px_rgba(31,68,209,0.07)] sm:px-12 sm:py-14">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-20 -z-10 size-48 rounded-full bg-receipt/30"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-24 -z-10 size-52 rounded-full bg-success/30"
        />

        <div className="flex items-center justify-center gap-2 font-display text-sm font-semibold">
          <Warehouse aria-hidden="true" size={20} className="text-primary" />
          <span>
            Склад <span className="text-primary">Контроль</span>
          </span>
        </div>

        <div
          aria-hidden="true"
          className="my-9 flex items-center justify-center gap-2 font-display text-[clamp(3rem,17vw,6.5rem)] font-bold leading-none text-primary"
        >
          4
          <div className="relative grid size-[1.15em] place-items-center rounded-full bg-receipt/40">
            <div className="grid size-[0.86em] -rotate-6 place-items-center rounded-[0.23em] bg-primary text-white shadow-lg shadow-primary/20">
              <PackageSearch size="0.55em" strokeWidth={1.7} />
            </div>
            <div className="absolute -right-1 bottom-0 grid size-[0.38em] rotate-12 place-items-center rounded-[0.1em] border-2 border-white bg-warning text-ink">
              <Box size="0.22em" />
            </div>
          </div>
          4
        </div>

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
