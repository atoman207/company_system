"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ImageIcon, Pencil, Plus, Search, Trash2 } from "lucide-react";
import type { DocumentType, Employee, PersonDocument } from "@/lib/types";
import { apiFetch } from "@/lib/client";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { ExportButton } from "@/components/ExportButton";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DocumentForm } from "@/components/DocumentForm";
import { documentTypeLabels } from "@/lib/labels";
import { daysUntil, expiryLevel, formatDate } from "@/lib/format";

export default function DocumentsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">読み込み中...</p>}>
      <DocumentsInner />
    </Suspense>
  );
}

function DocumentsInner() {
  const searchParams = useSearchParams();
  const { isAdmin } = useAuth();

  const [documents, setDocuments] = useState<PersonDocument[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [type, setType] = useState<DocumentType | "all">("all");
  const [expiry, setExpiry] = useState<"all" | "alert" | "expired" | "soon">(
    (searchParams.get("expiry") as "alert") ?? "all",
  );
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<PersonDocument | null>(null);
  const [toDelete, setToDelete] = useState<PersonDocument | null>(null);
  const [preview, setPreview] = useState<PersonDocument | null>(null);
  const today = useMemo(() => new Date(), []);

  function load() {
    setLoading(true);
    Promise.all([
      apiFetch<PersonDocument[]>("/api/documents"),
      apiFetch<Employee[]>("/api/employees"),
    ])
      .then(([d, e]) => {
        setDocuments(d);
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
    return documents.filter((d) => {
      if (type !== "all" && d.type !== type) return false;
      const lvl = expiryLevel(d.expiryDate, today);
      if (expiry === "alert" && !(lvl === "expired" || lvl === "soon")) return false;
      if (expiry === "expired" && lvl !== "expired") return false;
      if (expiry === "soon" && lvl !== "soon") return false;
      if (needle) {
        const hay = `${empName(d.employeeId)} ${empCode(d.employeeId)} ${d.number} ${d.notes}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documents, employees, q, type, expiry, today]);

  async function onDelete() {
    if (!toDelete) return;
    await apiFetch(`/api/documents/${toDelete.id}`, { method: "DELETE" });
    setToDelete(null);
    load();
  }

  const alertCount = documents.filter((d) => {
    const lvl = expiryLevel(d.expiryDate, today);
    return lvl === "expired" || lvl === "soon";
  }).length;

  return (
    <div>
      <PageHeader
        title="書類管理"
        subtitle="在留カード・運転免許証・パスポート等の有効期限を管理します"
        actions={
          <>
            <ExportButton type="documents" ids={filtered.map((d) => d.id)} />
            <button className="btn-primary" onClick={() => setCreating(true)}>
              <Plus size={16} />
              書類登録
            </button>
          </>
        }
      />

      {alertCount > 0 && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          ⚠️ 有効期限が切れている、または60日以内に切れる書類が {alertCount}{" "}
          件あります。更新手続きをご確認ください。
        </div>
      )}

      {/* Filters */}
      <div className="card mb-4 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input pl-9"
              placeholder="スタッフ名・書類番号で検索"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select
            className="input"
            value={type}
            onChange={(e) => setType(e.target.value as DocumentType | "all")}
          >
            <option value="all">種別：すべて</option>
            {Object.entries(documentTypeLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={expiry}
            onChange={(e) => setExpiry(e.target.value as typeof expiry)}
          >
            <option value="all">有効期限：すべて</option>
            <option value="alert">要確認（期限切れ+間近）</option>
            <option value="expired">期限切れのみ</option>
            <option value="soon">期限間近のみ</option>
          </select>
        </div>
        <p className="mt-3 text-xs text-gray-500">
          {filtered.length} 件 / 全 {documents.length} 件
        </p>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">スタッフ</th>
                <th className="px-4 py-2.5 font-medium">書類種別</th>
                <th className="px-4 py-2.5 font-medium">書類番号</th>
                <th className="px-4 py-2.5 font-medium">発行日</th>
                <th className="px-4 py-2.5 font-medium">有効期限</th>
                <th className="px-4 py-2.5 font-medium">画像</th>
                <th className="px-4 py-2.5 text-right font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-gray-400">読み込み中...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-gray-400">該当する書類がありません</td>
                </tr>
              ) : (
                filtered.map((d) => {
                  const lvl = expiryLevel(d.expiryDate, today);
                  const days = daysUntil(d.expiryDate, today);
                  return (
                    <tr key={d.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-800">{empName(d.employeeId)}</p>
                        <p className="font-mono text-xs text-gray-400">{empCode(d.employeeId)}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-700">{documentTypeLabels[d.type]}</td>
                      <td className="px-4 py-3 font-mono text-xs text-gray-600">{d.number || "―"}</td>
                      <td className="px-4 py-3 text-gray-600">{formatDate(d.issueDate)}</td>
                      <td className="px-4 py-3">
                        <span className="text-gray-700">{formatDate(d.expiryDate)}</span>
                        {lvl === "expired" && (
                          <Badge className="ml-2 bg-red-100 text-red-800">期限切れ</Badge>
                        )}
                        {lvl === "soon" && (
                          <Badge className="ml-2 bg-amber-100 text-amber-800">
                            残り{days}日
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setPreview(d)}
                          className="inline-flex items-center gap-1 text-xs text-brand-600 hover:underline"
                        >
                          <ImageIcon size={14} /> 表示
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setEditing(d)}
                            className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-brand-600"
                            title="編集"
                          >
                            <Pencil size={16} />
                          </button>
                          {isAdmin && (
                            <button
                              onClick={() => setToDelete(d)}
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

      <Modal open={creating} title="書類の登録" onClose={() => setCreating(false)}>
        <DocumentForm
          employees={employees}
          onSaved={() => {
            setCreating(false);
            load();
          }}
          onCancel={() => setCreating(false)}
        />
      </Modal>

      <Modal open={!!editing} title="書類の編集" onClose={() => setEditing(null)}>
        {editing && (
          <DocumentForm
            employees={employees}
            doc={editing}
            onSaved={() => {
              setEditing(null);
              load();
            }}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      {/* Image preview */}
      <Modal
        open={!!preview}
        title={preview ? `${documentTypeLabels[preview.type]}｜${empName(preview.employeeId)}` : ""}
        onClose={() => setPreview(null)}
      >
        {preview && (
          <div>
            {/*
              IMAGE: 書類スキャン画像
              推奨: public/images/documents/ に配置（例: residence_card_sample.png）
              下の <img> は fileUrl を参照。未配置時はプレースホルダー枠を表示。
            */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview.fileUrl}
              alt={documentTypeLabels[preview.type]}
              className="mx-auto max-h-80 rounded-lg border border-gray-200 bg-gray-50 object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
                const ph = e.currentTarget.nextElementSibling as HTMLElement | null;
                if (ph) ph.style.display = "flex";
              }}
            />
            <div
              className="mx-auto hidden h-56 w-full items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 text-sm text-gray-400"
              style={{ display: "none" }}
            >
              画像プレースホルダー：{preview.fileUrl}
            </div>
            <dl className="mt-4 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">書類番号</dt>
                <dd className="font-mono text-gray-800">{preview.number || "―"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">有効期限</dt>
                <dd className="text-gray-800">{formatDate(preview.expiryDate)}</dd>
              </div>
              {preview.notes && (
                <div className="flex justify-between">
                  <dt className="text-gray-500">備考</dt>
                  <dd className="text-gray-800">{preview.notes}</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        message={`${empName(toDelete?.employeeId ?? "")} の「${toDelete ? documentTypeLabels[toDelete.type] : ""}」を削除します。よろしいですか？`}
        onConfirm={onDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
