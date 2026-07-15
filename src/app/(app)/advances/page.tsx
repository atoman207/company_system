"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  CircleDollarSign,
  Pencil,
  Plus,
  Search,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import type { Advance, AdvanceStatus, Employee } from "@/lib/types";
import { apiFetch } from "@/lib/client";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { ExportButton } from "@/components/ExportButton";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { AdvanceForm } from "@/components/AdvanceForm";
import { advanceStatusColors, advanceStatusLabels } from "@/lib/labels";
import { formatDate, formatYen } from "@/lib/format";

export default function AdvancesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">読み込み中...</p>}>
      <AdvancesInner />
    </Suspense>
  );
}

function AdvancesInner() {
  const searchParams = useSearchParams();
  const { isAdmin } = useAuth();

  const [advances, setAdvances] = useState<Advance[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<AdvanceStatus | "all">(
    (searchParams.get("status") as AdvanceStatus) ?? "all",
  );
  const [month, setMonth] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Advance | null>(null);
  const [toDelete, setToDelete] = useState<Advance | null>(null);

  function load() {
    setLoading(true);
    Promise.all([
      apiFetch<Advance[]>("/api/advances"),
      apiFetch<Employee[]>("/api/employees"),
    ])
      .then(([a, e]) => {
        setAdvances(a);
        setEmployees(e);
      })
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  const empName = (id: string) => {
    const e = employees.find((x) => x.id === id);
    return e ? `${e.lastName} ${e.firstName}` : "(不明)";
  };
  const empCode = (id: string) => employees.find((x) => x.id === id)?.code ?? "";

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return advances.filter((a) => {
      if (status !== "all" && a.status !== status) return false;
      if (month && a.repaymentMonth !== month) return false;
      if (needle) {
        const hay = `${empName(a.employeeId)} ${empCode(a.employeeId)} ${a.reason}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [advances, employees, q, status, month]);

  const summary = useMemo(() => {
    const pending = advances.filter((a) => a.status === "pending");
    const approved = advances.filter((a) => a.status === "approved");
    const paid = advances.filter((a) => a.status === "paid");
    const sum = (rows: Advance[]) => rows.reduce((t, r) => t + r.amount, 0);
    return {
      pendingCount: pending.length,
      pendingAmount: sum(pending),
      approvedAmount: sum(approved),
      paidAmount: sum(paid),
    };
  }, [advances]);

  async function updateStatus(a: Advance, newStatus: AdvanceStatus) {
    await apiFetch(`/api/advances/${a.id}`, {
      method: "PUT",
      body: JSON.stringify({ status: newStatus }),
    });
    load();
  }

  async function onDelete() {
    if (!toDelete) return;
    await apiFetch(`/api/advances/${toDelete.id}`, { method: "DELETE" });
    setToDelete(null);
    load();
  }

  return (
    <div>
      <PageHeader
        title="給与前払い管理"
        subtitle="前払い（給与前払い）の申請・承認・支払・控除を管理します"
        actions={
          <>
            <ExportButton type="advances" ids={filtered.map((a) => a.id)} />
            <button className="btn-primary" onClick={() => setCreating(true)}>
              <Plus size={16} />
              前払い申請
            </button>
          </>
        }
      />

      {/* Summary */}
      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SummaryCard label="申請中" value={`${summary.pendingCount}件`} sub={formatYen(summary.pendingAmount)} color="text-amber-600" />
        <SummaryCard label="承認済（未払）" value={formatYen(summary.approvedAmount)} sub="支払待ち" color="text-blue-600" />
        <SummaryCard label="支払済（未控除）" value={formatYen(summary.paidAmount)} sub="控除待ち" color="text-emerald-600" />
        <SummaryCard label="総申請件数" value={`${advances.length}件`} sub="累計" color="text-gray-700" />
      </div>

      {/* Filters */}
      <div className="card mb-4 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input pl-9"
              placeholder="スタッフ名・事由で検索"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select
            className="input"
            value={status}
            onChange={(e) => setStatus(e.target.value as AdvanceStatus | "all")}
          >
            <option value="all">状態：すべて</option>
            {Object.entries(advanceStatusLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <input
            type="month"
            className="input"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            title="控除予定月で絞り込み"
          />
        </div>
        <p className="mt-3 text-xs text-gray-500">
          {filtered.length} 件 / 全 {advances.length} 件
        </p>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">申請日</th>
                <th className="px-4 py-2.5 font-medium">スタッフ</th>
                <th className="px-4 py-2.5 font-medium">金額</th>
                <th className="px-4 py-2.5 font-medium">事由</th>
                <th className="px-4 py-2.5 font-medium">控除予定月</th>
                <th className="px-4 py-2.5 font-medium">状態</th>
                <th className="px-4 py-2.5 text-right font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-gray-400">
                    読み込み中...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-gray-400">
                    該当する申請がありません
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">{formatDate(a.requestDate)}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{empName(a.employeeId)}</p>
                      <p className="font-mono text-xs text-gray-400">{empCode(a.employeeId)}</p>
                    </td>
                    <td className="px-4 py-3 font-bold text-gray-800">{formatYen(a.amount)}</td>
                    <td className="px-4 py-3 text-gray-600">{a.reason || "―"}</td>
                    <td className="px-4 py-3 text-gray-600">{a.repaymentMonth || "―"}</td>
                    <td className="px-4 py-3">
                      <Badge className={advanceStatusColors[a.status]}>
                        {advanceStatusLabels[a.status]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {/* Approval workflow */}
                        {a.status === "pending" && isAdmin && (
                          <>
                            <button
                              onClick={() => updateStatus(a, "approved")}
                              className="btn-secondary !px-2 !py-1 text-emerald-700"
                              title="承認"
                            >
                              <Check size={14} /> 承認
                            </button>
                            <button
                              onClick={() => updateStatus(a, "rejected")}
                              className="btn-secondary !px-2 !py-1 text-red-600"
                              title="却下"
                            >
                              <X size={14} /> 却下
                            </button>
                          </>
                        )}
                        {a.status === "pending" && !isAdmin && (
                          <span className="text-xs text-gray-400">承認待ち</span>
                        )}
                        {a.status === "approved" && (
                          <button
                            onClick={() => updateStatus(a, "paid")}
                            className="btn-secondary !px-2 !py-1 text-brand-700"
                            title="支払済にする"
                          >
                            <CircleDollarSign size={14} /> 支払
                          </button>
                        )}
                        {a.status === "paid" && (
                          <button
                            onClick={() => updateStatus(a, "repaid")}
                            className="btn-secondary !px-2 !py-1 text-gray-600"
                            title="控除（返済）済にする"
                          >
                            <Undo2 size={14} /> 控除済
                          </button>
                        )}
                        <button
                          onClick={() => setEditing(a)}
                          className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-brand-600"
                          title="編集"
                        >
                          <Pencil size={16} />
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => setToDelete(a)}
                            className="rounded p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600"
                            title="削除（管理者）"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {!isAdmin && (
        <p className="mt-3 text-xs text-gray-400">
          ※ 承認・却下は管理者のみ実行できます。一般ユーザーは申請と内容編集が可能です。
        </p>
      )}

      <Modal open={creating} title="前払い申請" onClose={() => setCreating(false)}>
        <AdvanceForm
          employees={employees}
          onSaved={() => {
            setCreating(false);
            load();
          }}
          onCancel={() => setCreating(false)}
        />
      </Modal>

      <Modal open={!!editing} title="前払い申請の編集" onClose={() => setEditing(null)}>
        {editing && (
          <AdvanceForm
            employees={employees}
            advance={editing}
            onSaved={() => {
              setEditing(null);
              load();
            }}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        message={`${empName(toDelete?.employeeId ?? "")} の前払い申請（${formatYen(toDelete?.amount ?? 0)}）を削除します。よろしいですか？`}
        onConfirm={onDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

function SummaryCard({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: string;
  sub: string;
  color: string;
}) {
  return (
    <div className="card p-4">
      <p className="text-xs text-gray-500">{label}</p>
      <p className={`mt-1 text-lg font-bold ${color}`}>{value}</p>
      <p className="text-xs text-gray-400">{sub}</p>
    </div>
  );
}
