import { Ribbon } from "./ribbon";

export function StatusBanner({ children }: { children: React.ReactNode }) {
  return (
    <div className="status-banner" aria-hidden>
      <Ribbon />
      {children}
    </div>
  );
}
