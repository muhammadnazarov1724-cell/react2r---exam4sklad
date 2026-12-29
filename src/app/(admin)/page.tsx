import { Suspense } from "react";

import { requireRole } from "@/features/auth";

import {
  getDashboard,
  getNewOrders,
  DashboardStats,
  DashboardActions,
  DashboardOrders,
  IncomeChart,
  TopProducts,
  MonthFilter,
  DashboardSections,
} from "@/features/dashboard";

type Props = {
  searchParams: Promise<{
    month?: string;
  }>;
};

async function DashboardContent({ searchParams }: Props) {
  await requireRole("ADMIN");

  const params = await searchParams;

  const month =
    typeof params.month === "string" &&
    /^20\d{2}-(0[1-9]|1[0-2])$/.test(params.month)
      ? params.month
      : undefined;

  const [dashboard, orders] = await Promise.all([
    getDashboard(month),
    getNewOrders(),
  ]);

  const today = new Date().toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Dushanbe",
  });

  return (
    <div className="mx-auto max-w-270 space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <p className="mb-2 capitalize text-muted">{today}</p>

          <h1 className="font-display text-2xl font-bold lg:text-4xl">
            Что делаем сегодня?
          </h1>
        </div>

        <MonthFilter month={dashboard.month} />
      </div>

      <DashboardStats data={dashboard} />

      <DashboardActions
        ordersCount={dashboard.newOrdersCount}
        returnsCount={dashboard.pendingReturnsCount}
      />

      <DashboardOrders orders={orders} />

      <div className="grid gap-5 xl:grid-cols-2">
        <IncomeChart data={dashboard.incomeByDay} />

        <TopProducts products={dashboard.topProducts} />
      </div>

      <DashboardSections />
    </div>
  );
}

export default function DashboardPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

function DashboardLoading() {
  return (
    <div className="mx-auto max-w-270 animate-pulse space-y-6">
      <p role="status" className="sr-only">
        Загрузка статистики
      </p>

      <div className="h-12 w-2/3 rounded-xl bg-slate-200" />

      <div className="h-48 rounded-card bg-slate-200" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-40 rounded-card bg-slate-200" />
        ))}
      </div>

      <div className="h-64 rounded-card bg-slate-200" />
    </div>
  );
}
