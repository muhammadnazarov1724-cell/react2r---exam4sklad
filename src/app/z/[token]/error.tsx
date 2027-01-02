"use client";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto mt-16 max-w-lg rounded-card bg-white p-6">
      <h1 className="text-xl font-bold">Не удалось загрузить каталог</h1>

      <button
        className="mt-5 rounded-xl bg-primary px-5 py-3 text-white"
        onClick={() => retry()}
      >
        Повторить
      </button>
    </main>
  );
}
