"use client";

import { useFormStatus } from "react-dom";

import { LogOut } from "lucide-react";

import { logoutUser } from "../actions";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/30 px-3 py-2 text-sm font-bold transition hover:bg-white/15 sm:text-base disabled:opacity-50"
    >
      <LogOut size={20} />

      {pending ? "Выходим..." : "Выйти"}
    </button>
  );
}

export function LogoutButton() {
  return (
    <form action={logoutUser}>
      <SubmitButton />
    </form>
  );
}