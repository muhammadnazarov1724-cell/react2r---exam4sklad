import { Suspense } from "react";

import Link from "next/link";

import { z } from "zod";

import { requireRole } from "@/features/auth";

import { getShipments } from "@/features/shipments/queries";

import { formatDate, formatMoney } from "@/shared/lib/format";

import { LedgerLoading } from "@/shared/ui/ledger-loading";

// Props

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Tabs

const tabs = [
  {
    label: "Все",
    value: undefined,
  },
  {
    label: "Магазины",
    value: "TRANSFER",
  },
  {
    label: "Оптовики",
    value: "ORDER",
  },
] as const;

// Server component

async function Content({ searchParams }: Props) {
  await requireRole("ADMIN");

  const query = await searchParams;

  // Filters

  const type = z.enum(["TRANSFER", "ORDER"]).safeParse(query.type).data;

  const cursor = z.uuid().safeParse(query.cursor).data;

  // Get shipments

  const { items, nextCursor } = await getShipments({
    type,
    cursor,
  });

  const first = type ? "/shipments?type=" + type : "/shipments";

  return (
    <div className="space-y-5">
      {/* Back */}

      <Link href="/" className="text-primary">
        ← На главную
      </Link>

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="section-title">Накладные</h1>

        <Link
          href="/transfer"
          className="rounded-xl bg-primary px-5 py-3 text-white"
        >
          Новая передача
        </Link>
      </div>

      {/* Filters */}

      <nav aria-label="Тип накладной" className="switcher flex-wrap">
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={tab.value ? "/shipments?type=" + tab.value : "/shipments"}
            className={type === tab.value ? "bg-primary" : ""}
            aria-current={type === tab.value ? "page" : undefined}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {/* Empty state */}

      {items.length === 0 && (
        <p className="rounded-card bg-white p-6 text-muted">
          Накладных по этому запросу нет.
        </p>
      )}

      {/* Shipments list */}

      {items.map((item) => (
        <Link
          key={item.id}
          href={"/shipments/" + item.id}
          className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-white p-5 transition-shadow hover:shadow-md"
        >
          <div>
            <p className="text-sm text-muted">
              {item.number} · {formatDate(item.createdAt)}
            </p>

            <h2 className="mt-1 text-lg font-bold">{item.recipient.name}</h2>

            <p className="text-sm text-muted">
              {item.type === "TRANSFER" ? "Магазин" : "Оптовик"}
              {" · "}
              Позиций: {item.itemsCount}
            </p>
          </div>

          <strong className="text-primary">{formatMoney(item.total)} →</strong>
        </Link>
      ))}

      {/* Pagination */}

      <div className="flex flex-wrap gap-5 text-primary">
        {cursor && <Link href={first}>К началу списка</Link>}

        {nextCursor && (
          <Link
            href={
              first +
              (type ? "&" : "?") +
              "cursor=" +
              encodeURIComponent(nextCursor)
            }
          >
            Следующая страница →
          </Link>
        )}
      </div>
    </div>
  );
}

// Page

export default function ShipmentsPage(props: Props) {
  return (
    <Suspense fallback={<LedgerLoading label="Загрузка накладных" />}>
      <Content {...props} />
    </Suspense>
  );
}
