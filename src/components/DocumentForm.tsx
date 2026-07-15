"use client";

import { useState } from "react";
import type { DocumentType, Employee, PersonDocument } from "@/lib/types";
import { apiFetch } from "@/lib/client";
import { documentTypeLabels } from "@/lib/labels";

export function DocumentForm({
  employees,
  doc,
  onSaved,
  onCancel,
}: {
  employees: Employee[];
  doc?: PersonDocument;
  onSaved: (d: PersonDocument) => void;
  onCancel: () => void;
}) {
  const [employeeId, setEmployeeId] = useState(doc?.employeeId ?? "");
  const [type, setType] = useState<DocumentType>(doc?.type ?? "residence_card");
  const [number, setNumber] = useState(doc?.number ?? "");
  const [issueDate, setIssueDate] = useState(doc?.issueDate ?? "");
  const [expiryDate, setExpiryDate] = useState(doc?.expiryDate ?? "");
  const [fileUrl, setFileUrl] = useState(
    doc?.fileUrl ?? "/images/documents/placeholder.svg",
  );
  const [notes, setNotes] = useState(doc?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!employeeId) return setError("対象スタッフを選択してください");
    setSaving(true);
    const payload = {
      employeeId,
      type,
      number,
      issueDate: issueDate || null,
      expiryDate: expiryDate || null,
      fileUrl,
      notes,
    };
    try {
      const saved = doc
        ? await apiFetch<PersonDocument>(`/api/documents/${doc.id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
          })
        : await apiFetch<PersonDocument>("/api/documents", {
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
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.code}｜{e.lastName} {e.firstName}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">書類種別</label>
          <select
            className="input"
            value={type}
            onChange={(e) => setType(e.target.value as DocumentType)}
          >
            {Object.entries(documentTypeLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">書類番号</label>
          <input
            className="input"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="在留カード番号 等"
          />
        </div>
        <div>
          <label className="label">発行日</label>
          <input
            type="date"
            className="input"
            value={issueDate}
            onChange={(e) => setIssueDate(e.target.value)}
          />
        </div>
        <div>
          <label className="label">有効期限</label>
          <input
            type="date"
            className="input"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
          />
        </div>
      </div>
      <div>
        <label className="label">画像ファイルパス</label>
        <input
          className="input"
          value={fileUrl}
          onChange={(e) => setFileUrl(e.target.value)}
        />
        <p className="mt-1 text-xs text-gray-400">
          スキャン画像は public/images/documents/ に配置し、そのパスを指定します。
          （デモではプレースホルダー画像を表示）
        </p>
      </div>
      <div>
        <label className="label">備考</label>
        <textarea
          className="input min-h-[60px]"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="在留資格など"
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
          {saving ? "保存中..." : doc ? "更新する" : "登録する"}
        </button>
      </div>
    </form>
  );
}
