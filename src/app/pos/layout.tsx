import { Suspense } from "react";

import {
  requireRole,
  LogoutButton,
} from "@/features/auth";

async function CashierContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole("CASHIER");

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-5">
          <div>
            <h1 className="font-display text-xl font-bold">
              Касса
            </h1>

            <p className="mt-1 text-sm text-muted">
              {user.shop?.name} · {user.name}
            </p>
          </div>

          <LogoutButton />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {children}
      </main>
    </div>
  );
}

export default function PosLayout({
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
      <CashierContent>
        {children}
      </CashierContent>
    </Suspense>
  );
}