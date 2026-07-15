"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import type { Employee, EmploymentType, PersonStatus } from "@/lib/types";
import { apiFetch } from "@/lib/client";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { ExportButton } from "@/components/ExportButton";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmployeeForm } from "@/components/EmployeeForm";
import {
  employmentTypeLabels,
  personStatusColors,
  personStatusLabels,
} from "@/lib/labels";
import { ageFromBirthDate, formatYen } from "@/lib/format";

export default function PersonnelPage() {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">読み込み中...</p>}>
      <PersonnelInner />
    </Suspense>
  );
}

function PersonnelInner() {
  const searchParams = useSearchParams();
  const { isAdmin } = useAuth();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<PersonStatus | "all">(
    (searchParams.get("status") as PersonStatus) ?? "all",
  );
  const [empType, setEmpType] = useState<EmploymentType | "all">("all");
  const [nationality, setNationality] = useState<string>("all");

  const [editing, setEditing] = useState<Employee | null>(null);
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<Employee | null>(null);
  const today = useMemo(() => new Date(), []);

  function load() {
    setLoading(true);
    apiFetch<Employee[]>("/api/employees")
      .then(setEmployees)
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  const nationalities = useMemo(
    () => Array.from(new Set(employees.map((e) => e.nationality))).sort(),
    [employees],
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return employees.filter((e) => {
      if (status !== "all" && e.status !== status) return false;
      if (empType !== "all" && e.employmentType !== empType) return false;
      if (nationality !== "all" && e.nationality !== nationality) return false;
      if (needle) {
        const hay = [
          e.code,
          e.lastName,
          e.firstName,
          e.lastNameKana,
          e.firstNameKana,
          e.phone,
          e.email,
          e.dispatchCompany,
          e.position,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [employees, q, status, empType, nationality]);

  async function onDelete() {
    if (!toDelete) return;
    await apiFetch(`/api/employees/${toDelete.id}`, { method: "DELETE" });
    setToDelete(null);
    load();
  }

  return (
    <div>
      <PageHeader
        title="人材台帳"
        subtitle="応募者・在籍・退職スタッフを一元管理します"
        actions={
          <>
            <ExportButton type="employees" ids={filtered.map((e) => e.id)} />
            <button className="btn-primary" onClick={() => setCreating(true)}>
              <Plus size={16} />
              新規登録
            </button>
          </>
        }
      />

      {/* Filters */}
      <div className="card mb-4 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              className="input pl-9"
              placeholder="氏名・番号・派遣先で検索"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select
            className="input"
            value={status}
            onChange={(e) => setStatus(e.target.value as PersonStatus | "all")}
          >
            <option value="all">状態：すべて</option>
            {Object.entries(personStatusLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={empType}
            onChange={(e) => setEmpType(e.target.value as EmploymentType | "all")}
          >
            <option value="all">雇用形態：すべて</option>
            {Object.entries(employmentTypeLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={nationality}
            onChange={(e) => setNationality(e.target.value)}
          >
            <option value="all">国籍：すべて</option>
            {nationalities.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-3 text-xs text-gray-500">
          {filtered.length} 件 / 全 {employees.length} 件
        </p>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                <Th>管理番号</Th>
                <Th>氏名</Th>
                <Th>状態</Th>
                <Th>雇用形態</Th>
                <Th>国籍</Th>
                <Th>年齢</Th>
                <Th>派遣先 / 職種</Th>
                <Th>時給</Th>
                <Th className="text-right">操作</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-gray-400">
                    読み込み中...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-gray-400">
                    該当するデータがありません
                  </td>
                </tr>
              ) : (
                filtered.map((e) => {
                  const age = ageFromBirthDate(e.birthDate, today);
                  return (
                    <tr key={e.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-xs text-gray-600">
                        {e.code}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/personnel/${e.id}`}
                          className="font-medium text-gray-800 hover:text-brand-600"
                        >
                          {e.lastName} {e.firstName}
                        </Link>
                        <p className="text-xs text-gray-400">
                          {e.lastNameKana} {e.firstNameKana}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={personStatusColors[e.status]}>
                          {personStatusLabels[e.status]}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {employmentTypeLabels[e.employmentType]}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{e.nationality}</td>
                      <td className="px-4 py-3 text-gray-600">
                        {age != null ? `${age}歳` : "―"}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        <p>{e.dispatchCompany || "―"}</p>
                        <p className="text-xs text-gray-400">{e.position}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {formatYen(e.hourlyWage)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/personnel/${e.id}`}
                            className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-brand-600"
                            title="詳細"
                          >
                            <Eye size={16} />
                          </Link>
                          <button
                            onClick={() => setEditing(e)}
                            className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-brand-600"
                            title="編集"
                          >
                            <Pencil size={16} />
                          </button>
                          {isAdmin && (
                            <button
                              onClick={() => setToDelete(e)}
                              className="rounded p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600"
                              title="削除（管理者）"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create */}
      <Modal
        open={creating}
        title="新規スタッフ登録"
        size="xl"
        onClose={() => setCreating(false)}
      >
        <EmployeeForm
          onSaved={() => {
            setCreating(false);
            load();
          }}
          onCancel={() => setCreating(false)}
        />
      </Modal>

      {/* Edit */}
      <Modal
        open={!!editing}
        title="スタッフ情報の編集"
        size="xl"
        onClose={() => setEditing(null)}
      >
        {editing && (
          <EmployeeForm
            employee={editing}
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
        message={`「${toDelete?.lastName} ${toDelete?.firstName}」を削除します。関連する前払い・書類データも削除されます。よろしいですか？`}
        onConfirm={onDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

function Th({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <th className={`px-4 py-2.5 font-medium ${className}`}>{children}</th>;
}
