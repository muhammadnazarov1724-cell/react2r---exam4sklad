"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Search, X } from "lucide-react";

type Props = {
  search: string;
};

export function ProductSearch({ search }: Props) {
  const router = useRouter();

  const [value, setValue] = useState(search);

  useEffect(() => {
    if (value.trim() === search) {
      return;
    }

    const timer = setTimeout(() => {
      const params = new URLSearchParams();

      if (value.trim()) {
        params.set("search", value.trim());
      }

      const query = params.toString();

      router.replace(query ? `/products?${query}` : "/products", {
        scroll: false,
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [value, search, router]);

  return (
    <div className="relative">
      <Search
        size={23}
        className="absolute left-5 top-1/2 -translate-y-1/2 text-muted"
      />

      <label htmlFor="product-search" className="sr-only">
        Поиск товара
      </label>

      <input
        id="product-search"
        type="text"
        value={value}
        maxLength={100}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Найти товар по названию или коду"
        className="h-16 w-full rounded-2xl border border-transparent bg-white pr-14 pl-14 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
      />

      {value && (
        <button
          type="button"
          aria-label="Очистить поиск"
          onClick={() => setValue("")}
          className="absolute right-5 top-1/2 -translate-y-1/2 cursor-pointer text-muted hover:text-error"
        >
          <X size={22} />
        </button>
      )}
    </div>
  );
}
