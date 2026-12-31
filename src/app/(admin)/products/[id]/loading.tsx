export default function ProductDetailsLoading() {
  return (
    <div className="mx-auto max-w-270 animate-pulse space-y-6">
      <span role="status" className="sr-only">
        Загрузка карточки товара
      </span>

      <div className="h-6 w-28 rounded-lg bg-slate-200" />

      {/* Заголовок */}

      <div className="flex items-center gap-5 rounded-card bg-white p-8">
        <div className="size-20 shrink-0 rounded-card bg-slate-200" />

        <div className="flex-1 space-y-4">
          <div className="h-8 w-2/3 rounded-xl bg-slate-200" />

          <div className="h-5 w-1/3 rounded-lg bg-slate-100" />
        </div>
      </div>

      {/* Остатки */}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-40 rounded-card bg-slate-200" />

        <div className="h-40 rounded-card bg-slate-200" />
      </div>

      {/* Цены */}

      <div className="rounded-card bg-white p-8">
        <div className="mb-6 h-7 w-28 rounded-lg bg-slate-200" />

        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-28 rounded-2xl bg-slate-100" />
          ))}
        </div>
      </div>

      {/* История */}

      <div className="space-y-5 rounded-card bg-white p-8">
        <div className="h-7 w-48 rounded-lg bg-slate-200" />

        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-14 rounded-xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}
