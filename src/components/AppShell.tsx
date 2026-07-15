"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { roleLabels } from "@/lib/labels";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Redirect unauthenticated users to the login screen.
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">
        読み込み中...
      </div>
    );
  }
  if (!user) return null;

  async function onLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-3">
          {/* Simple breadcrumb-ish title based on the path */}
          <MobileNavHint pathname={pathname} />
          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="text-sm font-medium text-gray-800">{user.name}</p>
              <p className="text-xs text-gray-500">{roleLabels[user.role]}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
              {user.name.slice(0, 1)}
            </div>
            <button
              onClick={onLogout}
              className="btn-secondary"
              title="ログアウト"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">ログアウト</span>
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-x-hidden p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}

function MobileNavHint({ pathname }: { pathname: string }) {
  const map: Record<string, string> = {
    "/dashboard": "ダッシュボード",
    "/personnel": "人材台帳",
    "/advances": "給与前払い",
    "/documents": "書類管理",
    "/settings": "設定・権限管理",
  };
  const key = Object.keys(map).find((k) => pathname.startsWith(k));
  return (
    <p className="text-sm font-semibold text-gray-700">
      {key ? map[key] : "人材派遣管理システム"}
    </p>
  );
}
