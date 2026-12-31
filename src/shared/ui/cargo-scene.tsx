"use client";

import type { PointerEvent } from "react";
import { ArrowUp, Layers } from "lucide-react";

// The camera stays above and to the right, so only three faces are visible.
function Crate({ kind }: { kind: "base" | "lime" | "violet" | "ice" }) {
  return (
    <div className={`crate crate-${kind}`}>
      <div className="crate-lid" />
      <div className="crate-side">
        {kind !== "base" && (
          <span>
            <ArrowUp />
            <ArrowUp />
          </span>
        )}
      </div>
      <div className="crate-front">{kind === "violet" && <Layers />}</div>
    </div>
  );
}

function tilt(event: PointerEvent<HTMLDivElement>) {
  if (
    event.pointerType !== "mouse" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const scene = event.currentTarget;
  const rect = scene.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  scene.style.setProperty("--turn", `${x * 32}deg`);
  scene.style.setProperty("--lift", `${y * 14}deg`);
}

export function CargoScene() {
  return (
    <div
      className="cargo-scene"
      aria-hidden="true"
      onPointerMove={tilt}
      onPointerLeave={({ currentTarget }) => {
        currentTarget.style.removeProperty("--turn");
        currentTarget.style.removeProperty("--lift");
      }}
    >
      <div className="cargo-model">
        <Crate kind="base" />
        <Crate kind="ice" />
        <Crate kind="violet" />
        <Crate kind="lime" />
      </div>
    </div>
  );
}
