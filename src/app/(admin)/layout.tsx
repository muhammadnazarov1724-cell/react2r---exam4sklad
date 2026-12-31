import { Suspense } from "react";

import { WorkspaceNav } from "@/shared/ui/workspace-nav";
import { Brand } from "@/shared/ui/brand";
import { UserRound } from "lucide-react";
import Link from "next/link";

import { requireRole, LogoutButton } from "@/features/auth";

async function AdminContent({ children }: { children: React.ReactNode }) {
  const user = await requireRole("ADMIN");

  return (
    <div className="workspace">
      <header className="workspace-side">
        <Link href="/">
          <Brand />
        </Link>
        <Suspense fallback={null}>
          <WorkspaceNav />
        </Suspense>
        <div className="account">
          <UserRound aria-hidden size={20} />
          <div>
            <strong>{user.name}</strong>
            <p>Владелец</p>
          </div>
          <LogoutButton />
        </div>
      </header>
      <main className="workspace-main">{children}</main>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center">Загрузка...</div>
      }
    >
      <AdminContent>{children}</AdminContent>
    </Suspense>
  );
}
