import { Suspense } from "react";

import Link from "next/link";

import { z } from "zod";

import { getLinks } from "@/features/links/queries";

import { getRecipients } from "@/features/links/actions";

import { LinkForm } from "@/features/links/components/link-form";

import { LinkCard } from "@/features/links/components/link-card";

import { LedgerLoading } from "@/shared/ui/ledger-loading";

// Props

type Props = {
  searchParams: Promise<{
    cursor?: string | string[];
  }>;
};

// Server component

async function Content({ searchParams }: Props) {
  const cursor = z.uuid().safeParse((await searchParams).cursor).data;

  // Parallel requests

  const [data, people] = await Promise.all([getLinks(cursor), getRecipients()]);

  return (
    <div className="space-y-5">
      {/* Back */}

      <Link className="text-primary" href="/">
        ← На главную
      </Link>

      {/* Header */}

      <h1 className="section-title">Ссылки для заказа</h1>

      {/* Create link */}

      <LinkForm initial={people} />

      {/* Empty state */}

      {!data.items.length && <p>Ссылок пока нет</p>}

      {/* Links list */}

      {data.items.map((item) => (
        <LinkCard key={item.id} item={item} />
      ))}

      {/* Pagination */}

      <div className="flex gap-4 text-primary">
        {cursor && <Link href="/links">В начало</Link>}

        {data.nextCursor && (
          <Link
            href={{
              pathname: "/links",

              query: {
                cursor: data.nextCursor,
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
    <Suspense fallback={<LedgerLoading label="Загрузка ссылок" />}>
      <Content {...props} />
    </Suspense>
  );
}
