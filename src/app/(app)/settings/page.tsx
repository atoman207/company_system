"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, ShieldAlert, Trash2 } from "lucide-react";
import type { PublicUser } from "@/lib/types";
import { apiFetch } from "@/lib/client";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { UserForm } from "@/components/UserForm";
import { roleLabels } from "@/lib/labels";
import { formatDate } from "@/lib/format";

export default function SettingsPage() {
  const { user, isAdmin } = useAuth();
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<PublicUser | null>(null);
  const [toDelete, setToDelete] = useState<PublicUser | null>(null);

  function load() {
    setLoading(true);
    apiFetch<PublicUser[]>("/api/users")
      .then(setUsers)
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }
  useEffect(() => {
    if (isAdmin) load();
    else setLoading(false);
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <ShieldAlert className="mx-auto mb-3 text-red-500" size={40} />
        <h2 className="text-lg font-semibold text-gray-800">アクセス権限がありません</h2>
        <p className="mt-2 text-sm text-gray-500">
          この画面は管理者のみが利用できます。
        </p>
      </div>
    );
  }

  async function onDelete() {
    if (!toDelete) return;
    try {
      await apiFetch(`/api/users/${toDelete.id}`, { method: "DELETE" });
      setToDelete(null);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "削除に失敗しました");
      setToDelete(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="設定・権限管理"
        subtitle="システム利用ユーザーと権限（管理者／一般ユーザー）を管理します"
        actions={
          <button className="btn-primary" onClick={() => setCreating(true)}>
            <Plus size={16} />
            ユーザー追加
          </button>
        }
      />

      {/* Permission matrix reference */}
      <div className="card mb-6 p-5">
        <h2 className="mb-3 text-sm font-semibold text-gray-800">権限一覧</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="text-left text-xs text-gray-500">
              <tr>
                <th className="py-2 font-medium">機能</th>
                <th className="py-2 text-center font-medium">管理者</th>
                <th className="py-2 text-center font-medium">一般ユーザー</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {[
                ["人材・書類の閲覧／登録／編集", true, true],
                ["前払いの申請", true, true],
                ["前払いの承認・却下", true, false],
                ["データの削除", true, false],
                ["Excel出力", true, true],
                ["ユーザー・権限管理", true, false],
              ].map(([label, a, u]) => (
                <tr key={label as string}>
                  <td className="py-2 text-gray-700">{label}</td>
                  <td className="py-2 text-center">{a ? "✅" : "—"}</td>
                  <td className="py-2 text-center">{u ? "✅" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Users table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">表示名</th>
                <th className="px-4 py-2.5 font-medium">ログインID</th>
                <th className="px-4 py-2.5 font-medium">権限</th>
                <th className="px-4 py-2.5 font-medium">状態</th>
                <th className="px-4 py-2.5 font-medium">作成日</th>
                <th className="px-4 py-2.5 text-right font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-gray-400">読み込み中...</td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {u.name}
                      {u.id === user?.id && (
                        <span className="ml-2 text-xs text-brand-600">（自分）</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{u.username}</td>
                    <td className="px-4 py-3">
                      <Badge
                        className={
                          u.role === "admin"
                            ? "bg-brand-100 text-brand-700"
                            : "bg-gray-100 text-gray-600"
                        }
                      >
                        {roleLabels[u.role]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {u.active ? (
                        <Badge className="bg-emerald-100 text-emerald-800">有効</Badge>
                      ) : (
                        <Badge className="bg-gray-200 text-gray-600">無効</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setEditing(u)}
                          className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-brand-600"
                          title="編集"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => setToDelete(u)}
                          disabled={u.id === user?.id}
                          className="rounded p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                          title={u.id === user?.id ? "自分自身は削除できません" : "削除"}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={creating} title="ユーザーの追加" onClose={() => setCreating(false)}>
        <UserForm
          onSaved={() => {
            setCreating(false);
            load();
          }}
          onCancel={() => setCreating(false)}
        />
      </Modal>

      <Modal open={!!editing} title="ユーザーの編集" onClose={() => setEditing(null)}>
        {editing && (
          <UserForm
            user={editing}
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
        message={`ユーザー「${toDelete?.name}」を削除します。よろしいですか？`}
        onConfirm={onDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
