"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { CalendarDays } from "lucide-react";

type Props = {
  month: string;
};

export function MonthFilter({ month }: Props) {
  const router = useRouter();

  const [isPending, startTransition] = useTransition();

  function changeMonth(value: string) {
    if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(value)) {
      return;
    }

    startTransition(() => {
      router.replace(`/?month=${value}`, {
        scroll: false,
      });
    });
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-receipt bg-white px-4 py-3 shadow-sm focus-within:ring-2 focus-within:ring-primary">
      <CalendarDays
        size={22}
        className="text-primary"
      />

      <label htmlFor="month" className="sr-only">
        Выберите месяц
      </label>

      <input
        id="month"
        type="month"
        min="2000-01"
        max="2099-12"
        defaultValue={month}
        key={month}
        disabled={isPending}
        onChange={(e) => changeMonth(e.target.value)}
        className="cursor-pointer bg-transparent font-semibold outline-none disabled:opacity-50"
      />
    </div>
  );
}