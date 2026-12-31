import { Suspense } from "react";

import Link from "next/link";

import { StatusBanner } from "@/shared/ui/status-banner";
import { LockKeyhole } from "lucide-react";

import { getMe } from "@/features/auth";

async function ForbiddenContent() {
  const user = await getMe();

  const isCashier = user.role === "CASHIER";

  return (
    <main className="entry-screen grid min-h-dvh place-items-center p-5">
      <div className="status-card rounded-card bg-white">
        <StatusBanner>
          <LockKeyhole size={50} />
        </StatusBanner>
        <h1 className="mt-6 font-display text-3xl font-bold">Нет доступа</h1>

        <p className="mt-4 text-muted">
          {isCashier
            ? "Этот раздел открыт только владельцу."
            : "Этот раздел доступен только кассиру."}
        </p>

        <Link
          href={isCashier ? "/pos" : "/"}
          className="mt-7 flex h-14 items-center justify-center rounded-2xl bg-primary font-bold text-white transition hover:bg-blue-800"
        >
          {isCashier ? "К товарам магазина" : "На главную"}
        </Link>
      </div>
    </main>
  );
}

export default function ForbiddenPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center">Загрузка...</div>
      }
    >
      <ForbiddenContent />
    </Suspense>
  );
}
