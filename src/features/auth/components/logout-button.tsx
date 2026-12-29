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
      className="flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 font-semibold transition hover:bg-red-50 hover:text-error disabled:opacity-50"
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