"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Boxes,
  PackageOpen,
  FileText,
  Plus,
  Store,
  Users as WholesalersIcon,
  Link2 as OrderLinksIcon,
} from "lucide-react";

const links = [
  { href: "/", title: "Обзор", icon: LayoutDashboard },
  { href: "/products", title: "Товары", icon: Boxes },
  {
    href: "/receipts",
    title: "Приходы и партии",
    icon: PackageOpen,
    routes: ["/receipts", "/batches"],
  },
  {
    href: "/shops",
    title: "Магазины",
    icon: Store,
  },
  { href: "/shipments", title: "Накладные", icon: FileText },
  { href: "/wholesalers", title: "Оптовики", icon: WholesalersIcon },
  {
    href: "/links",
    title: "Ссылки",
    icon: OrderLinksIcon,
  },
];

export function WorkspaceNav() {
  const path = usePathname();
  return (
    <nav className="workspace-nav" aria-label="Основные разделы">
      {links.map(({ href, title, icon: Icon, routes = [href] }) => (
        <Link
          key={href}
          href={href}
          aria-current={
            routes.some(
              (route) => path === route || path.startsWith(route + "/"),
            )
              ? "location"
              : undefined
          }
        >
          <Icon size={20} aria-hidden />
          {title}
        </Link>
      ))}
      <Link href="/receipts/new" className="nav-add" aria-label="Новый приход">
        <Plus size={21} aria-hidden />
        <span>Новый приход</span>
      </Link>
    </nav>
  );
}
