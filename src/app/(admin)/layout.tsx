import { Suspense } from "react";

import Link from "next/link";

import {
  requireRole,
  LogoutButton,
} from "@/features/auth";

async function AdminContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole("ADMIN");

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-360 items-center justify-between gap-4 px-5 py-5 lg:px-10">
          <Link
            href="/"
            className="font-display text-xl font-bold"
          >
            Склад
            <span className="text-primary">
              {" "}Контроль
            </span>
          </Link>

          <div className="flex items-center gap-5">
            <div className="hidden text-right sm:block">
              <p className="font-bold">
                {user.name}
              </p>

              <p className="text-sm text-muted">
                Владелец
              </p>
            </div>

            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-360 px-5 py-8 lg:px-10">
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center">
          Загрузка...
        </div>
      }
    >
      <AdminContent>
        {children}
      </AdminContent>
    </Suspense>
  );
}