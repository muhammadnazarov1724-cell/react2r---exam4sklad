import Link from "next/link";

import { ArrowDownLeft, ArrowUpRight, TrendingUp, Wallet } from "lucide-react";

import { formatMoney } from "@/shared/lib/format";

import type { Dashboard } from "../schema";

type Props = {
  data: Dashboard;
};

export function DashboardStats({ data }: Props) {
  return (
    <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {/* Итог */}

      <div className="rounded-card bg-primary p-6 text-white lg:col-span-2">
        <p className="text-lg font-semibold text-white/80">
          {data.balance >= 0 ? "За месяц в плюсе на" : "За месяц в минусе на"}
        </p>

        <h2 className="mt-4 break-words font-display text-3xl font-bold lg:text-5xl">
          {formatMoney(Math.abs(data.balance))}
        </h2>

        <div className="mt-6 flex flex-wrap gap-5">
          <div className="flex items-center gap-2">
            <ArrowUpRight size={20} />

            <span>Доходы {formatMoney(data.income.total)}</span>
          </div>

          <div className="flex items-center gap-2">
            <ArrowDownLeft size={20} />

            <span>Расходы {formatMoney(data.expenses.total)}</span>
          </div>
        </div>
      </div>

      {/* Долги */}

      <Link
        href="/wholesalers"
        className="rounded-card bg-warning p-6 transition hover:brightness-95"
      >
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold">Вам должны</p>

          <Wallet size={25} />
        </div>

        <h2 className="mt-5 break-words font-display text-3xl font-bold">
          {formatMoney(data.debt.total)}
        </h2>

        <p className="mt-5 font-semibold">
          Должников: {data.debt.debtorsCount} →
        </p>
      </Link>

      {/* Доходы */}

      <div className="rounded-card bg-white p-6">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-muted">Доходы</p>

          <ArrowUpRight size={24} className="text-green-600" />
        </div>

        <h3 className="mt-4 break-words font-display text-2xl font-bold">
          {formatMoney(data.income.total)}
        </h3>

        <div className="mt-4 space-y-2 text-sm text-muted">
          <p>Магазины — {formatMoney(data.income.shops)}</p>

          <p>Оптовики — {formatMoney(data.income.wholesale)}</p>
        </div>
      </div>

      {/* Расходы */}

      <div className="rounded-card bg-white p-6">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-muted">Расходы</p>

          <ArrowDownLeft size={24} className="text-error" />
        </div>

        <h3 className="mt-4 break-words font-display text-2xl font-bold">
          {formatMoney(data.expenses.total)}
        </h3>

        <div className="mt-4 space-y-2 text-sm text-muted">
          <p>Закупка — {formatMoney(data.expenses.purchases)}</p>

          <p>Доп. расходы — {formatMoney(data.expenses.receiptExpenses)}</p>
        </div>
      </div>

      {/* Прибыль */}

      <div className="rounded-card bg-white p-6">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-muted">Прибыль</p>

          <TrendingUp size={24} className="text-primary" />
        </div>

        <h3
          className={`mt-4 break-words font-display text-2xl font-bold ${
            data.profit < 0 ? "text-error" : "text-green-700"
          }`}
        >
          {formatMoney(data.profit)}
        </h3>

        <p className="mt-4 text-sm text-muted">Прибыль от проданных товаров</p>
      </div>
    </section>
  );
}
