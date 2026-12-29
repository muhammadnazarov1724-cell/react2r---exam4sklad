import { Suspense } from "react";

import Link from "next/link";

import { LockKeyhole } from "lucide-react";

import { getMe } from "@/features/auth";

async function ForbiddenContent() {
  const user = await getMe();

  const isCashier = user.role === "CASHIER";

  return (
    <main className="grid min-h-dvh place-items-center bg-background p-5">
      <div className="w-full max-w-lg rounded-card bg-white p-8 text-center">
        <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-red-50">
          <LockKeyhole
            size={36}
            className="text-error"
          />
        </div>

        <h1 className="mt-6 font-display text-3xl font-bold">
          Нет доступа
        </h1>

        <p className="mt-4 text-muted">
          {isCashier
            ? "Этот раздел открыт только владельцу."
            : "Этот раздел доступен только кассиру."}
        </p>

        <Link
          href={isCashier ? "/pos" : "/"}
          className="mt-7 flex h-14 items-center justify-center rounded-2xl bg-primary font-bold text-white transition hover:bg-blue-800"
        >
          {isCashier
            ? "К товарам магазина"
            : "На главную"}
        </Link>
      </div>
    </main>
  );
}

export default function ForbiddenPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center">
          Загрузка...
        </div>
      }
    >
      <ForbiddenContent />
    </Suspense>
  );
}