"use client";

import { useState } from "react";
import type { PublicUser, Role } from "@/lib/types";
import { apiFetch } from "@/lib/client";
import { roleLabels } from "@/lib/labels";

export function UserForm({
  user,
  onSaved,
  onCancel,
}: {
  user?: PublicUser;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [username, setUsername] = useState(user?.username ?? "");
  const [name, setName] = useState(user?.name ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>(user?.role ?? "user");
  const [active, setActive] = useState(user?.active ?? true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!username) return setError("ユーザー名は必須です");
    if (!user && !password) return setError("パスワードは必須です");
    setSaving(true);
    try {
      if (user) {
        await apiFetch(`/api/users/${user.id}`, {
          method: "PUT",
          body: JSON.stringify({ name, role, active, password: password || undefined }),
        });
      } else {
        await apiFetch("/api/users", {
          method: "POST",
          body: JSON.stringify({ username, name, password, role, active }),
        });
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存に失敗しました");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div>
        <label className="label">ユーザー名（ログインID）*</label>
        <input
          className="input"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={!!user}
        />
        {user && (
          <p className="mt-1 text-xs text-gray-400">
            ログインIDは変更できません。
          </p>
        )}
      </div>
      <div>
        <label className="label">表示名</label>
        <input
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div>
        <label className="label">
          {user ? "パスワード（変更する場合のみ入力）" : "パスワード *"}
        </label>
        <input
          type="password"
          className="input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={user ? "（変更しない場合は空欄）" : ""}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">権限</label>
          <select
            className="input"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            {(["admin", "user"] as Role[]).map((r) => (
              <option key={r} value={r}>
                {roleLabels[r]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">状態</label>
          <select
            className="input"
            value={active ? "1" : "0"}
            onChange={(e) => setActive(e.target.value === "1")}
          >
            <option value="1">有効</option>
            <option value="0">無効（ログイン不可）</option>
          </select>
        </div>
      </div>

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          キャンセル
        </button>
        <button className="btn-primary" disabled={saving}>
          {saving ? "保存中..." : user ? "更新する" : "登録する"}
        </button>
      </div>
    </form>
  );
}
