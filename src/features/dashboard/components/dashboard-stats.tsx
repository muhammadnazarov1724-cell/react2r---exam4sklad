import { CargoScene } from "@/shared/ui/cargo-scene";
import { Ribbon } from "@/shared/ui/ribbon";
import Link from "next/link";

import { ArrowDownLeft, ArrowUpRight, TrendingUp, Wallet } from "lucide-react";

import { formatMoney } from "@/shared/lib/format";

import type { Dashboard } from "../schema";

type Props = {
  data: Dashboard;
};

export function DashboardStats({ data }: Props) {
  return (
    <section className="dashboard-stats">
      {/* Итог */}

      <div className="balance-panel rounded-card text-white">
        <Ribbon />
        <CargoScene />
        <p className="font-bold">
          {data.balance >= 0 ? "За месяц в плюсе на" : "За месяц в минусе на"}
        </p>

        <h2 className="mt-2 font-extrabold tracking-tight">
          {formatMoney(Math.abs(data.balance))}
        </h2>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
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

      <Link href="/wholesalers" className="debt-panel rounded-card">
        <div className="flex items-center justify-between">
          <p className="font-bold">Вам должны</p>

          <Wallet size={25} aria-hidden />
        </div>

        <h2 className="my-3 text-3xl font-extrabold tracking-tight xl:text-4xl">
          {formatMoney(data.debt.total)}
        </h2>

        <p className="font-bold">Должников: {data.debt.debtorsCount} →</p>
      </Link>

      {/* Доходы */}

      <div className="rounded-card bg-white">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-muted">Доходы</p>

          <ArrowUpRight size={24} className="text-green-600" />
        </div>

        <h3 className="break-words">{formatMoney(data.income.total)}</h3>

        <div className="text-sm text-muted">
          <p>Магазины — {formatMoney(data.income.shops)}</p>

          <p>Оптовики — {formatMoney(data.income.wholesale)}</p>
        </div>
      </div>

      {/* Расходы */}

      <div className="rounded-card bg-white">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-muted">Расходы</p>

          <ArrowDownLeft size={24} className="text-error" />
        </div>

        <h3 className="break-words">{formatMoney(data.expenses.total)}</h3>

        <div className="text-sm text-muted">
          <p>Закупка — {formatMoney(data.expenses.purchases)}</p>

          <p>Доп. расходы — {formatMoney(data.expenses.receiptExpenses)}</p>
        </div>
      </div>

      {/* Прибыль */}

      <div className="rounded-card bg-white">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-muted">Прибыль</p>

          <TrendingUp size={24} className="text-primary" />
        </div>

        <h3
          className={`break-words ${
            data.profit < 0 ? "text-error" : "text-green-700"
          }`}
        >
          {formatMoney(data.profit)}
        </h3>

        <p className="text-sm text-muted">Прибыль от проданных товаров</p>
      </div>
    </section>
  );
}
