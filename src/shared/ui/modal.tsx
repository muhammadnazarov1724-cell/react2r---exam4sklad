"use client";

import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from "react";

import { X } from "lucide-react";

type Props = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  locked?: boolean;
};

export function Modal({
  title,
  children,
  onClose,
  locked = false,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();

        if (!locked) {
          onClose();
        }
      }}
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          !locked
        ) {
          onClose();
        }
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-lg rounded-card bg-white p-0 text-ink shadow-2xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-sm"
    >
      <div className="p-6 sm:p-8">
        <div className="mb-7 flex items-center justify-between gap-4">
          <h2
            id={titleId}
            className="font-display text-xl font-bold"
          >
            {title}
          </h2>

          <button
            type="button"
            aria-label="Закрыть"
            disabled={locked}
            onClick={onClose}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-background transition hover:bg-slate-200 disabled:opacity-50"
          >
            <X size={22} />
          </button>
        </div>

        {children}
      </div>
    </dialog>
  );
}