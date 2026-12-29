import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/unbounded";
import "./globals.css";

export const metadata: Metadata = {
  title: "Склад Контроль",
  description: "Учёт товаров, продаж и заказов оптовиков",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru">
      <body className="min-h-dvh bg-background font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
