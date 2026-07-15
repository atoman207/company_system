"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Banknote,
  FileText,
  UserCheck,
  Users,
} from "lucide-react";
import type { Advance, Employee, PersonDocument } from "@/lib/types";
import { apiFetch } from "@/lib/client";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/Badge";
import {
  advanceStatusColors,
  advanceStatusLabels,
  documentTypeLabels,
} from "@/lib/labels";
import { expiryLevel, formatDate, formatYen } from "@/lib/format";

export default function DashboardPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [advances, setAdvances] = useState<Advance[]>([]);
  const [documents, setDocuments] = useState<PersonDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const today = useMemo(() => new Date(), []);

  useEffect(() => {
    Promise.all([
      apiFetch<Employee[]>("/api/employees"),
      apiFetch<Advance[]>("/api/advances"),
      apiFetch<PersonDocument[]>("/api/documents"),
    ])
      .then(([e, a, d]) => {
        setEmployees(e);
        setAdvances(a);
        setDocuments(d);
      })
      .finally(() => setLoading(false));
  }, []);

  const empName = (id: string) => {
    const e = employees.find((x) => x.id === id);
    return e ? `${e.lastName} ${e.firstName}` : "(不明)";
  };

  const stats = useMemo(() => {
    const employed = employees.filter((e) => e.status === "employed").length;
    const applicants = employees.filter((e) => e.status === "applicant").length;
    const pending = advances.filter((a) => a.status === "pending").length;
    const expiring = documents.filter((d) => {
      const lvl = expiryLevel(d.expiryDate, today);
      return lvl === "soon" || lvl === "expired";
    }).length;
    return { employed, applicants, pending, expiring };
  }, [employees, advances, documents, today]);

  const pendingAdvances = advances.filter((a) => a.status === "pending");
  const expiringDocs = documents
    .filter((d) => {
      const lvl = expiryLevel(d.expiryDate, today);
      return lvl === "soon" || lvl === "expired";
    })
    .sort((a, b) => (a.expiryDate ?? "").localeCompare(b.expiryDate ?? ""));

  // Nationality breakdown (simple bar chart).
  const nationalityBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    employees.forEach((e) => counts.set(e.nationality, (counts.get(e.nationality) ?? 0) + 1));
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [employees]);
  const maxNat = Math.max(1, ...nationalityBreakdown.map(([, n]) => n));

  if (loading) {
    return <p className="text-sm text-gray-500">読み込み中...</p>;
  }

  return (
    <div>
      <PageHeader
        title="ダッシュボード"
        subtitle="全体の状況をひと目で確認できます"
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={<UserCheck size={20} />}
          label="在籍スタッフ"
          value={stats.employed}
          unit="名"
          color="bg-emerald-500"
          href="/personnel?status=employed"
        />
        <StatCard
          icon={<Users size={20} />}
          label="応募者"
          value={stats.applicants}
          unit="名"
          color="bg-amber-500"
          href="/personnel?status=applicant"
        />
        <StatCard
          icon={<Banknote size={20} />}
          label="前払い申請中"
          value={stats.pending}
          unit="件"
          color="bg-brand-500"
          href="/advances?status=pending"
        />
        <StatCard
          icon={<AlertTriangle size={20} />}
          label="期限切れ間近の書類"
          value={stats.expiring}
          unit="件"
          color="bg-red-500"
          href="/documents?expiry=alert"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Pending advances */}
        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-800">
              承認待ちの前払い申請
            </h2>
            <Link href="/advances" className="text-xs text-brand-600 hover:underline">
              一覧へ →
            </Link>
          </div>
          {pendingAdvances.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-400">
              承認待ちの申請はありません
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {pendingAdvances.map((a) => (
                <li key={a.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {empName(a.employeeId)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDate(a.requestDate)}・{a.reason}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-800">
                      {formatYen(a.amount)}
                    </p>
                    <Badge className={advanceStatusColors[a.status]}>
                      {advanceStatusLabels[a.status]}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Expiring documents */}
        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-800">
              有効期限アラート（在留カード等）
            </h2>
            <Link href="/documents" className="text-xs text-brand-600 hover:underline">
              一覧へ →
            </Link>
          </div>
          {expiringDocs.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-400">
              期限が近い書類はありません
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {expiringDocs.map((d) => {
                const lvl = expiryLevel(d.expiryDate, today);
                return (
                  <li key={d.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {empName(d.employeeId)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {documentTypeLabels[d.type]}・{d.number}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-800">
                        {formatDate(d.expiryDate)}
                      </p>
                      <Badge
                        className={
                          lvl === "expired"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                        }
                      >
                        {lvl === "expired" ? "期限切れ" : "期限間近"}
                      </Badge>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Nationality breakdown */}
      <section className="card mt-6 p-5">
        <h2 className="mb-4 text-sm font-semibold text-gray-800">国籍別の内訳</h2>
        <div className="space-y-2.5">
          {nationalityBreakdown.map(([nat, count]) => (
            <div key={nat} className="flex items-center gap-3">
              <span className="w-20 shrink-0 text-xs text-gray-600">{nat}</span>
              <div className="h-4 flex-1 overflow-hidden rounded bg-gray-100">
                <div
                  className="h-full rounded bg-brand-500"
                  style={{ width: `${(count / maxNat) * 100}%` }}
                />
              </div>
              <span className="w-8 shrink-0 text-right text-xs font-medium text-gray-700">
                {count}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  unit,
  color,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  unit: string;
  color: string;
  href: string;
}) {
  return (
    <Link href={href} className="card p-4 transition-shadow hover:shadow-md">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg text-white ${color}`}>
          {icon}
        </div>
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-xl font-bold text-gray-800">
            {value}
            <span className="ml-0.5 text-sm font-normal text-gray-500">{unit}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}
