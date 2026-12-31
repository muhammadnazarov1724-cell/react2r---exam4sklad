"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Boxes,
  PackageOpen,
  Layers3,
  Plus,
  Store,
} from "lucide-react";

const links = [
  { href: "/", title: "Обзор", icon: LayoutDashboard },
  { href: "/products", title: "Товары", icon: Boxes },
  { href: "/receipts", title: "Приходы", icon: PackageOpen },
  { href: "/batches", title: "Партии", icon: Layers3 },
  {
    href: "/shops",
    title: "Магазины",
    icon: Store,
  },
];

export function WorkspaceNav() {
  const path = usePathname();
  return (
    <nav className="workspace-nav" aria-label="Основные разделы">
      {links.map(({ href, title, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={
            path === href || path.startsWith(href + "/")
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
