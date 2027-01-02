"use client";

import { useState, useTransition } from "react";

import { formatDate } from "@/shared/lib/format";

import type { OrderLink } from "../schema";

import { toggleLink } from "../actions";

// Status labels

const labels = {
  ACTIVE: "Активна",

  DISABLED: "Отключена",

  EXPIRED: "Истекла",
};

// Copy link

export function CopyLink({ token }: { token: string }) {
  const [note, setNote] = useState("");

  async function copy() {
    const url = window.location.origin + "/z/" + encodeURIComponent(token);

    try {
      await navigator.clipboard.writeText(url);

      setNote("Скопировано");
    } catch {
      setNote(url);
    }
  }

  return (
    <div className="min-w-0">
      <button type="button" className="font-bold text-primary" onClick={copy}>
        Скопировать ссылку
      </button>

      <p role="status" className="select-all break-all text-sm">
        {note}
      </p>
    </div>
  );
}

// Link card

export function LinkCard({ item }: { item: OrderLink }) {
  const [pending, start] = useTransition();

  const [error, setError] = useState("");

  const active = item.status === "ACTIVE";

  // Toggle status

  function toggle() {
    setError("");

    start(async () => {
      setError(await toggleLink(item.id, !active));
    });
  }

  return (
    <article className="space-y-3 rounded-card bg-white p-5">
      {/* Header */}

      <div className="flex flex-wrap justify-between gap-2">
        <h2 className="text-lg font-bold">
          {item.wholesaler?.name ?? "Без имени"}
        </h2>

        <span className={active ? "text-green-700" : "text-muted"}>
          {labels[item.status]}
        </span>
      </div>

      {/* Information */}

      <p className="text-muted">
        Создана {formatDate(item.createdAt)}
        {" · "}
        Товаров: {item.itemsCount}
        {" · "}
        {item.expiresAt ? "До " + formatDate(item.expiresAt) : "Без срока"}
      </p>

      {/* Buttons */}

      <div className="flex flex-wrap items-center gap-4">
        {active && <CopyLink token={item.token} />}

        {item.status !== "EXPIRED" && (
          <button
            disabled={pending}
            onClick={toggle}
            className="rounded-xl bg-receipt px-4 py-2 text-primary"
          >
            {pending ? "Обновляем…" : active ? "Отключить" : "Включить"}
          </button>
        )}
      </div>

      {/* Error */}

      {error && (
        <p role="alert" className="text-error">
          {error}
        </p>
      )}
    </article>
  );
}
