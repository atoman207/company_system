"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username, password);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "ログインに失敗しました");
    } finally {
      setSubmitting(false);
    }
  }

  function quickFill(u: string, p: string) {
    setUsername(u);
    setPassword(p);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 to-gray-100 px-4">
      <div className="w-full max-w-md">
        {/*
          IMAGE: 会社ロゴ
          推奨: public/images/logo.png （横 200px 程度、透過PNG）
          未配置の場合は下のアイコンが表示されます。
        */}
        <div className="mb-6 flex flex-col items-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lg">
            <Building2 size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-800">人材派遣管理システム</h1>
          <p className="mt-1 text-sm text-gray-500">社内スタッフ専用ポータル</p>
        </div>

        <form onSubmit={onSubmit} className="card space-y-4 p-6">
          <div>
            <label className="label">ユーザー名</label>
            <input
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              autoComplete="username"
            />
          </div>
          <div>
            <label className="label">パスワード</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button className="btn-primary w-full" disabled={submitting}>
            <LogIn size={16} />
            {submitting ? "ログイン中..." : "ログイン"}
          </button>
        </form>

        <div className="mt-4 rounded-lg border border-dashed border-gray-300 bg-white/60 p-4 text-xs text-gray-600">
          <p className="mb-2 font-semibold text-gray-700">デモ用アカウント</p>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => quickFill("admin", "admin123")}
              className="block w-full rounded border border-gray-200 bg-white px-2 py-1.5 text-left hover:bg-gray-50"
            >
              管理者: <code>admin</code> / <code>admin123</code>
            </button>
            <button
              type="button"
              onClick={() => quickFill("staff", "staff123")}
              className="block w-full rounded border border-gray-200 bg-white px-2 py-1.5 text-left hover:bg-gray-50"
            >
              一般ユーザー: <code>staff</code> / <code>staff123</code>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
