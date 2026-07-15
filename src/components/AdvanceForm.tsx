"use client";

import { useState } from "react";
import type { Advance, Employee } from "@/lib/types";
import { apiFetch } from "@/lib/client";

export function AdvanceForm({
  employees,
  advance,
  onSaved,
  onCancel,
}: {
  employees: Employee[];
  advance?: Advance;
  onSaved: (a: Advance) => void;
  onCancel: () => void;
}) {
  const [employeeId, setEmployeeId] = useState(advance?.employeeId ?? "");
  const [amount, setAmount] = useState<number>(advance?.amount ?? 0);
  const [requestDate, setRequestDate] = useState(
    advance?.requestDate ?? new Date().toISOString().slice(0, 10),
  );
  const [reason, setReason] = useState(advance?.reason ?? "");
  const [repaymentMonth, setRepaymentMonth] = useState(
    advance?.repaymentMonth ?? new Date().toISOString().slice(0, 7),
  );
  const [notes, setNotes] = useState(advance?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Only staff who can actually receive payroll (not applicants) are selectable.
  const selectable = employees.filter((e) => e.status !== "applicant");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!employeeId) return setError("対象スタッフを選択してください");
    if (!amount || amount <= 0) return setError("金額を入力してください");
    setSaving(true);
    const payload = { employeeId, amount, requestDate, reason, repaymentMonth, notes };
    try {
      const saved = advance
        ? await apiFetch<Advance>(`/api/advances/${advance.id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
          })
        : await apiFetch<Advance>("/api/advances", {
            method: "POST",
            body: JSON.stringify(payload),
          });
      onSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存に失敗しました");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div>
        <label className="label">対象スタッフ *</label>
        <select
          className="input"
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
        >
          <option value="">選択してください</option>
          {selectable.map((e) => (
            <option key={e.id} value={e.id}>
              {e.code}｜{e.lastName} {e.firstName}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">金額（円）*</label>
          <input
            type="number"
            className="input"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            min={0}
            step={1000}
          />
        </div>
        <div>
          <label className="label">申請日</label>
          <input
            type="date"
            className="input"
            value={requestDate}
            onChange={(e) => setRequestDate(e.target.value)}
          />
        </div>
      </div>
      <div>
        <label className="label">事由</label>
        <input
          className="input"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="医療費・帰省費用 など"
        />
      </div>
      <div>
        <label className="label">控除予定月</label>
        <input
          type="month"
          className="input"
          value={repaymentMonth}
          onChange={(e) => setRepaymentMonth(e.target.value)}
        />
        <p className="mt-1 text-xs text-gray-400">
          この前払い額を給与から控除する対象月です。
        </p>
      </div>
      <div>
        <label className="label">備考</label>
        <textarea
          className="input min-h-[60px]"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          キャンセル
        </button>
        <button className="btn-primary" disabled={saving}>
          {saving ? "保存中..." : advance ? "更新する" : "申請する"}
        </button>
      </div>
    </form>
  );
}
