import { Suspense } from "react";

import Link from "next/link";

import { z } from "zod";

import { getWholesalers } from "@/features/wholesalers/queries";

import { Controls, Search } from "@/features/wholesalers/components/controls";

import { LedgerLoading } from "@/shared/ui/ledger-loading";

import { formatMoney } from "@/shared/lib/format";

// Props

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Content

async function Content({ searchParams }: Props) {
  const query = await searchParams;

  const search =
    typeof query.search === "string" ? query.search.trim().slice(0, 100) : "";

  const cursor = z.uuid().safeParse(query.cursor).data;

  const { items, nextCursor } = await getWholesalers(search, cursor);

  return (
    <div className="space-y-5">
      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="section-title">Оптовики и долги</h1>

        <Controls />
      </div>

      {/* Search */}

      <Search initial={search} />

      {/* Empty */}

      {!items.length && <p>Оптовики не найдены</p>}

      {/* Wholesalers */}

      {items.map((item) => (
        <Link
          key={item.id}
          href={"/wholesalers/" + item.id}
          className="flex flex-wrap justify-between gap-4 rounded-card bg-white p-5 hover:shadow-md"
        >
          <div>
            <strong>{item.name}</strong>

            <p className="text-muted">
              {[item.phone, item.shopName, item.city]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>

          <strong className={item.debt > 0 ? "text-error" : "text-green-700"}>
            Долг {formatMoney(item.debt)} →
          </strong>
        </Link>
      ))}

      {/* Pagination */}

      <div className="flex gap-5 text-primary">
        {cursor && (
          <Link
            href={{
              pathname: "/wholesalers",
              query: { search },
            }}
          >
            В начало
          </Link>
        )}

        {nextCursor && (
          <Link
            href={{
              pathname: "/wholesalers",
              query: {
                search,
                cursor: nextCursor,
              },
            }}
          >
            Далее →
          </Link>
        )}
      </div>
    </div>
  );
}

// Page

export default function Page(props: Props) {
  return (
    <Suspense fallback={<LedgerLoading label="Загрузка оптовиков" />}>
      <Content {...props} />
    </Suspense>
  );
}
