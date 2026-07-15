"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil, User } from "lucide-react";
import type { Advance, Employee, PersonDocument } from "@/lib/types";
import { apiFetch } from "@/lib/client";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { EmployeeForm } from "@/components/EmployeeForm";
import {
  advanceStatusColors,
  advanceStatusLabels,
  documentTypeLabels,
  employmentTypeLabels,
  genderLabels,
  personStatusColors,
  personStatusLabels,
} from "@/lib/labels";
import {
  ageFromBirthDate,
  expiryLevel,
  formatDate,
  formatYen,
} from "@/lib/format";

export default function EmployeeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [advances, setAdvances] = useState<Advance[]>([]);
  const [documents, setDocuments] = useState<PersonDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const today = useMemo(() => new Date(), []);

  function load() {
    setLoading(true);
    Promise.all([
      apiFetch<Employee>(`/api/employees/${params.id}`),
      apiFetch<Advance[]>("/api/advances"),
      apiFetch<PersonDocument[]>("/api/documents"),
    ])
      .then(([e, a, d]) => {
        setEmployee(e);
        setAdvances(a.filter((x) => x.employeeId === params.id));
        setDocuments(d.filter((x) => x.employeeId === params.id));
      })
      .catch(() => setEmployee(null))
      .finally(() => setLoading(false));
  }
  useEffect(load, [params.id]);

  if (loading) return <p className="text-sm text-gray-500">読み込み中...</p>;
  if (!employee)
    return (
      <div>
        <p className="text-sm text-gray-500">対象が見つかりませんでした。</p>
        <Link href="/personnel" className="text-sm text-brand-600 hover:underline">
          ← 人材台帳へ戻る
        </Link>
      </div>
    );

  const age = ageFromBirthDate(employee.birthDate, today);

  return (
    <div>
      <button
        onClick={() => router.push("/personnel")}
        className="mb-3 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft size={16} /> 人材台帳へ戻る
      </button>

      <PageHeader
        title={`${employee.lastName} ${employee.firstName}`}
        subtitle={`${employee.lastNameKana} ${employee.firstNameKana}・${employee.code}`}
        actions={
          <button className="btn-primary" onClick={() => setEditing(true)}>
            <Pencil size={16} />
            編集
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile card */}
        <div className="card p-5 lg:col-span-1">
          <div className="flex flex-col items-center">
            {/*
              IMAGE: スタッフ顔写真
              推奨: public/images/avatars/{管理番号}.jpg （正方形 400x400 程度）
              未配置時は下のアイコンを表示。
            */}
            <div className="mb-3 flex h-24 w-24 items-center justify-center rounded-full bg-brand-100 text-brand-400">
              <User size={44} />
            </div>
            <Badge className={personStatusColors[employee.status]}>
              {personStatusLabels[employee.status]}
            </Badge>
          </div>
          <dl className="mt-5 space-y-2.5 text-sm">
            <Row label="性別" value={genderLabels[employee.gender]} />
            <Row
              label="生年月日"
              value={`${formatDate(employee.birthDate)}${age != null ? `（${age}歳）` : ""}`}
            />
            <Row label="国籍" value={employee.nationality} />
            <Row label="電話番号" value={employee.phone || "―"} />
            <Row label="メール" value={employee.email || "―"} />
            <Row label="住所" value={`〒${employee.postalCode} ${employee.address}`} />
            <Row
              label="緊急連絡先"
              value={`${employee.emergencyContactName || "―"} / ${employee.emergencyContactPhone || "―"}`}
            />
          </dl>
        </div>

        {/* Right column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Employment */}
          <section className="card p-5">
            <h2 className="mb-3 text-sm font-semibold text-gray-800">就業情報</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              <Row
                label="雇用形態"
                value={employmentTypeLabels[employee.employmentType]}
              />
              <Row label="時給" value={formatYen(employee.hourlyWage)} />
              <Row label="派遣先" value={employee.dispatchCompany || "―"} />
              <Row label="職種" value={employee.position || "―"} />
              <Row label="入社日" value={formatDate(employee.hireDate)} />
              <Row label="退職日" value={formatDate(employee.retireDate)} />
            </dl>
          </section>

          {/* Bank */}
          <section className="card p-5">
            <h2 className="mb-3 text-sm font-semibold text-gray-800">振込口座</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              <Row label="銀行" value={employee.bank.bankName || "―"} />
              <Row label="支店" value={employee.bank.branchName || "―"} />
              <Row
                label="口座"
                value={`${employee.bank.accountType} ${employee.bank.accountNumber || "―"}`}
              />
              <Row label="名義" value={employee.bank.accountHolder || "―"} />
            </dl>
          </section>

          {/* Advances */}
          <section className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-800">前払い履歴</h2>
              <Link href="/advances" className="text-xs text-brand-600 hover:underline">
                前払い管理へ →
              </Link>
            </div>
            {advances.length === 0 ? (
              <p className="py-4 text-center text-sm text-gray-400">
                前払いの記録はありません
              </p>
            ) : (
              <table className="w-full text-sm">
                <tbody className="divide-y divide-gray-100">
                  {advances.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2 text-gray-500">{formatDate(a.requestDate)}</td>
                      <td className="py-2 font-medium text-gray-800">
                        {formatYen(a.amount)}
                      </td>
                      <td className="py-2 text-gray-600">{a.reason}</td>
                      <td className="py-2 text-right">
                        <Badge className={advanceStatusColors[a.status]}>
                          {advanceStatusLabels[a.status]}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          {/* Documents */}
          <section className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-800">登録書類</h2>
              <Link href="/documents" className="text-xs text-brand-600 hover:underline">
                書類管理へ →
              </Link>
            </div>
            {documents.length === 0 ? (
              <p className="py-4 text-center text-sm text-gray-400">
                登録書類はありません
              </p>
            ) : (
              <table className="w-full text-sm">
                <tbody className="divide-y divide-gray-100">
                  {documents.map((d) => {
                    const lvl = expiryLevel(d.expiryDate, today);
                    return (
                      <tr key={d.id}>
                        <td className="py-2 font-medium text-gray-800">
                          {documentTypeLabels[d.type]}
                        </td>
                        <td className="py-2 font-mono text-xs text-gray-500">
                          {d.number}
                        </td>
                        <td className="py-2 text-gray-600">
                          有効期限：{formatDate(d.expiryDate)}
                        </td>
                        <td className="py-2 text-right">
                          {lvl === "expired" && (
                            <Badge className="bg-red-100 text-red-800">期限切れ</Badge>
                          )}
                          {lvl === "soon" && (
                            <Badge className="bg-amber-100 text-amber-800">期限間近</Badge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        </div>
      </div>

      <Modal
        open={editing}
        title="スタッフ情報の編集"
        size="xl"
        onClose={() => setEditing(false)}
      >
        <EmployeeForm
          employee={employee}
          onSaved={() => {
            setEditing(false);
            load();
          }}
          onCancel={() => setEditing(false)}
        />
      </Modal>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="shrink-0 text-gray-500">{label}</dt>
      <dd className="text-right font-medium text-gray-800">{value}</dd>
    </div>
  );
}
