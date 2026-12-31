import Link from "next/link";

import {
  ArrowRight,
  Package,
  Users,
  FileText,
  Warehouse,
  Link2,
  Store,
} from "lucide-react";

const sections = [
  {
    title: "Товары и остатки",
    description: "Сколько чего лежит на складе и в магазине",
    href: "/products",
    icon: Package,
  },
  {
    title: "Оптовики и долги",
    description: "Кто сколько взял, заплатил и сколько должен",
    href: "/wholesalers",
    icon: Users,
  },
  {
    title: "Накладные",
    description: "Документы на каждую отправку товара",
    href: "/shipments",
    icon: FileText,
  },
  {
    title: "Что пришло и ушло",
    description: "Каждый приход и остатки по партиям",
    href: "/batches",
    icon: Warehouse,
  },
  {
    title: "Ссылки для заказа",
    description: "Отправить оптовику прайс для заказа",
    href: "/links",
    icon: Link2,
  },
  {
    title: "Магазины и кассиры",
    description: "Магазины и доступ кассиров",
    href: "/shops",
    icon: Store,
  },
];

export function DashboardSections() {
  return (
    <section className="rounded-card bg-white p-6">
      <h2 className="mb-4 text-xl font-bold">Разделы</h2>
      <div className="grid gap-1">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <Link
              key={section.href}
              href={section.href}
              className="group flex items-center justify-between gap-4 rounded-xl px-2 py-2 transition hover:bg-background"
            >
              <div className="flex items-center gap-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-background text-primary">
                  <Icon size={20} />
                </div>

                <div>
                  <h3 className="font-bold">{section.title}</h3>

                  <p className="mt-1 text-xs text-muted">
                    {section.description}
                  </p>
                </div>
              </div>

              <ArrowRight
                size={22}
                className="shrink-0 text-primary transition group-hover:translate-x-1"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
