import Link from "next/link";

import Image from "next/image";

type Props = {
  ordersCount: number;
  returnsCount: number;
};

export function DashboardActions({ ordersCount, returnsCount }: Props) {
  const actions = [
    {
      title: "Товар пришёл",
      href: "/receipts/new",
      icon: "parcel",
      color: "bg-receipt",
      count: 0,
    },
    {
      title: "Отправить товар",
      href: "/transfer",
      icon: "van",
      color: "bg-success",
      count: 0,
    },
    {
      title: "Заказы оптовиков",
      href: "/orders",
      icon: "list",
      color: "bg-order",
      count: ordersCount,
    },
    {
      title: "Возвраты из магазина",
      href: "/returns",
      icon: "undo",
      color: "bg-warning",
      count: returnsCount,
    },
  ];

  return (
    <section className="quick-actions">
      {actions.map((action) => {
        return (
          <Link key={action.href} href={action.href} className="quick-link">
            <span className={action.color}>
              <Image
                alt=""
                width={64}
                height={64}
                unoptimized
                src={`/warehouse/${action.icon}.webp`}
              />
            </span>
            <strong>{action.title}</strong>
            {action.count > 0 && <span className="badge">{action.count}</span>}
          </Link>
        );
      })}
    </section>
  );
}
