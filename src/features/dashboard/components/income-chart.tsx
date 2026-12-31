import { formatMoney } from "@/shared/lib/format";

import type { IncomeByDay } from "../schema";

type Props = {
  data: IncomeByDay[];
};

export function IncomeChart({ data }: Props) {
  const maxIncome = Math.max(
    ...data.map((day) => day.shops + day.wholesale),
    1,
  );

  const hasIncome = data.some((day) => day.shops > 0 || day.wholesale > 0);

  return (
    <section className="chart-panel min-w-0 rounded-card bg-white p-6">
      <h2 className="text-xl font-bold">Доходы по дням</h2>

      <div className="mt-4 flex flex-wrap gap-5 text-sm text-muted">
        <div className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-primary" />
          Магазины
        </div>

        <div className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-order" />
          Оптовики
        </div>
      </div>

      {!hasIncome ? (
        <p className="py-20 text-center text-muted">
          За этот месяц доходов пока нет
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <div className="flex min-w-80 gap-1">
            {data.map((day, index) => {
              const shopsHeight = (day.shops / maxIncome) * 100;

              const wholesaleHeight = (day.wholesale / maxIncome) * 100;

              return (
                <div
                  key={day.date}
                  className="flex min-w-2 flex-1 flex-col items-center"
                >
                  <div
                    style={{ animationDelay: `${index * 14}ms` }}
                    className="income-bar flex h-56 w-full flex-col justify-end overflow-hidden rounded-t-md bg-slate-50"
                    title={`${day.date} — Магазины: ${formatMoney(day.shops)}, Оптовики: ${formatMoney(day.wholesale)}`}
                  >
                    <div
                      className="w-full bg-order"
                      style={{
                        height: `${wholesaleHeight}%`,
                      }}
                    />

                    <div
                      className="w-full bg-primary"
                      style={{
                        height: `${shopsHeight}%`,
                      }}
                    />

                    <span className="sr-only">
                      {day.date}. Магазины {formatMoney(day.shops)}. Оптовики{" "}
                      {formatMoney(day.wholesale)}.
                    </span>
                  </div>

                  <span className="mt-2 text-[10px] text-muted">
                    {day.date.slice(8, 10)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
