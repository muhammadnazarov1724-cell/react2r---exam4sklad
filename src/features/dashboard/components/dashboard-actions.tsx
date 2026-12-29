import Link from "next/link";

import { PackagePlus, Truck, ShoppingBag, Undo2 } from "lucide-react";

type Props = {
  ordersCount: number;
  returnsCount: number;
};

export function DashboardActions({ ordersCount, returnsCount }: Props) {
  const actions = [
    {
      title: "Товар пришёл",
      href: "/receipts/new",
      icon: PackagePlus,
      color: "bg-receipt",
      count: 0,
    },
    {
      title: "Отправить товар",
      href: "/transfer",
      icon: Truck,
      color: "bg-success",
      count: 0,
    },
    {
      title: "Заказы оптовиков",
      href: "/orders",
      icon: ShoppingBag,
      color: "bg-order",
      count: ordersCount,
    },
    {
      title: "Возвраты из магазина",
      href: "/returns",
      icon: Undo2,
      color: "bg-warning",
      count: returnsCount,
    },
  ];

  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {actions.map((action) => {
        const Icon = action.icon;

        return (
          <Link
            key={action.href}
            href={action.href}
            className={`${action.color} flex min-h-40 flex-col justify-between rounded-card p-5 transition hover:-translate-y-1 hover:shadow-md`}
          >
            <div className="flex items-center justify-between">
              <Icon size={32} />

              {action.count > 0 && (
                <span className="flex size-9 items-center justify-center rounded-full bg-ink font-bold text-white">
                  {action.count}
                </span>
              )}
            </div>

            <h3 className="mt-6 text-lg font-bold">{action.title}</h3>
          </Link>
        );
      })}
    </section>
  );
}
