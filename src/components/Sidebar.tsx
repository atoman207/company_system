"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Banknote,
  Building2,
  FileText,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const NAV = [
  { href: "/dashboard", label: "ダッシュボード", icon: LayoutDashboard },
  { href: "/personnel", label: "人材台帳", icon: Users },
  { href: "/advances", label: "給与前払い", icon: Banknote },
  { href: "/documents", label: "書類管理", icon: FileText },
  { href: "/settings", label: "設定・権限管理", icon: Settings, adminOnly: true },
];

export function Sidebar() {
  const pathname = usePathname();
  const { isAdmin } = useAuth();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-gray-200 bg-white md:flex">
      <div className="flex items-center gap-2 border-b border-gray-200 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
          <Building2 size={20} />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold text-gray-800">人材派遣</p>
          <p className="text-xs text-gray-500">管理システム</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {NAV.filter((n) => !n.adminOnly || isAdmin).map((n) => {
          const active =
            pathname === n.href || pathname.startsWith(n.href + "/");
          const Icon = n.icon;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-brand-50 text-brand-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Icon size={18} />
              {n.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gray-200 p-3 text-[11px] leading-relaxed text-gray-400">
        デモ版 v0.1
        <br />
        © 2026 Staffing Agency
      </div>
    </aside>
  );
}
