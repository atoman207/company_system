"use client";

import { useState } from "react";
import type { Employee } from "@/lib/types";
import { apiFetch } from "@/lib/client";
import { employmentTypeLabels, genderLabels, personStatusLabels } from "@/lib/labels";

type FormState = Omit<Employee, "id" | "createdAt" | "updatedAt">;

function blank(): FormState {
  return {
    code: "",
    lastName: "",
    firstName: "",
    lastNameKana: "",
    firstNameKana: "",
    gender: "male",
    birthDate: "",
    nationality: "日本",
    status: "applicant",
    employmentType: "dispatch",
    phone: "",
    email: "",
    postalCode: "",
    address: "",
    dispatchCompany: "",
    position: "",
    hireDate: null,
    retireDate: null,
    hourlyWage: 1300,
    bank: {
      bankName: "",
      branchName: "",
      accountType: "普通",
      accountNumber: "",
      accountHolder: "",
    },
    emergencyContactName: "",
    emergencyContactPhone: "",
    photoUrl: "/images/avatars/placeholder.svg",
    notes: "",
  };
}

export function EmployeeForm({
  employee,
  onSaved,
  onCancel,
}: {
  employee?: Employee;
  onSaved: (e: Employee) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<FormState>(
    employee ? { ...employee } : blank(),
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }
  function setBank<K extends keyof FormState["bank"]>(
    key: K,
    value: FormState["bank"][K],
  ) {
    setForm((f) => ({ ...f, bank: { ...f.bank, [key]: value } }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.lastName || !form.firstName) {
      setError("氏名（姓・名）は必須です");
      return;
    }
    setSaving(true);
    try {
      const saved = employee
        ? await apiFetch<Employee>(`/api/employees/${employee.id}`, {
            method: "PUT",
            body: JSON.stringify(form),
          })
        : await apiFetch<Employee>("/api/employees", {
            method: "POST",
            body: JSON.stringify(form),
          });
      onSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存に失敗しました");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Section title="基本情報">
        <Grid>
          <Field label="管理番号">
            <input
              className="input"
              value={form.code}
              onChange={(e) => set("code", e.target.value)}
              placeholder="自動採番（空欄可）"
            />
          </Field>
          <Field label="状態">
            <select
              className="input"
              value={form.status}
              onChange={(e) => set("status", e.target.value as FormState["status"])}
            >
              {Object.entries(personStatusLabels).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
          <Field label="姓 *">
            <input
              className="input"
              value={form.lastName}
              onChange={(e) => set("lastName", e.target.value)}
            />
          </Field>
          <Field label="名 *">
            <input
              className="input"
              value={form.firstName}
              onChange={(e) => set("firstName", e.target.value)}
            />
          </Field>
          <Field label="セイ（フリガナ）">
            <input
              className="input"
              value={form.lastNameKana}
              onChange={(e) => set("lastNameKana", e.target.value)}
            />
          </Field>
          <Field label="メイ（フリガナ）">
            <input
              className="input"
              value={form.firstNameKana}
              onChange={(e) => set("firstNameKana", e.target.value)}
            />
          </Field>
          <Field label="性別">
            <select
              className="input"
              value={form.gender}
              onChange={(e) => set("gender", e.target.value as FormState["gender"])}
            >
              {Object.entries(genderLabels).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
          <Field label="生年月日">
            <input
              type="date"
              className="input"
              value={form.birthDate}
              onChange={(e) => set("birthDate", e.target.value)}
            />
          </Field>
          <Field label="国籍">
            <input
              className="input"
              value={form.nationality}
              onChange={(e) => set("nationality", e.target.value)}
              placeholder="日本 / ベトナム など"
            />
          </Field>
        </Grid>
      </Section>

      <Section title="連絡先">
        <Grid>
          <Field label="電話番号">
            <input
              className="input"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
            />
          </Field>
          <Field label="メールアドレス">
            <input
              className="input"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
            />
          </Field>
          <Field label="郵便番号">
            <input
              className="input"
              value={form.postalCode}
              onChange={(e) => set("postalCode", e.target.value)}
              placeholder="000-0000"
            />
          </Field>
          <Field label="住所" full>
            <input
              className="input"
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
            />
          </Field>
          <Field label="緊急連絡先（氏名）">
            <input
              className="input"
              value={form.emergencyContactName}
              onChange={(e) => set("emergencyContactName", e.target.value)}
            />
          </Field>
          <Field label="緊急連絡先（電話）">
            <input
              className="input"
              value={form.emergencyContactPhone}
              onChange={(e) => set("emergencyContactPhone", e.target.value)}
            />
          </Field>
        </Grid>
      </Section>

      <Section title="就業情報">
        <Grid>
          <Field label="雇用形態">
            <select
              className="input"
              value={form.employmentType}
              onChange={(e) =>
                set("employmentType", e.target.value as FormState["employmentType"])
              }
            >
              {Object.entries(employmentTypeLabels).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
          <Field label="時給（円）">
            <input
              type="number"
              className="input"
              value={form.hourlyWage}
              onChange={(e) => set("hourlyWage", Number(e.target.value))}
            />
          </Field>
          <Field label="派遣先企業">
            <input
              className="input"
              value={form.dispatchCompany}
              onChange={(e) => set("dispatchCompany", e.target.value)}
            />
          </Field>
          <Field label="職種">
            <input
              className="input"
              value={form.position}
              onChange={(e) => set("position", e.target.value)}
            />
          </Field>
          <Field label="入社日">
            <input
              type="date"
              className="input"
              value={form.hireDate ?? ""}
              onChange={(e) => set("hireDate", e.target.value || null)}
            />
          </Field>
          <Field label="退職日">
            <input
              type="date"
              className="input"
              value={form.retireDate ?? ""}
              onChange={(e) => set("retireDate", e.target.value || null)}
            />
          </Field>
        </Grid>
      </Section>

      <Section title="振込口座">
        <Grid>
          <Field label="銀行名">
            <input
              className="input"
              value={form.bank.bankName}
              onChange={(e) => setBank("bankName", e.target.value)}
            />
          </Field>
          <Field label="支店名">
            <input
              className="input"
              value={form.bank.branchName}
              onChange={(e) => setBank("branchName", e.target.value)}
            />
          </Field>
          <Field label="種別">
            <select
              className="input"
              value={form.bank.accountType}
              onChange={(e) =>
                setBank("accountType", e.target.value as "普通" | "当座")
              }
            >
              <option value="普通">普通</option>
              <option value="当座">当座</option>
            </select>
          </Field>
          <Field label="口座番号">
            <input
              className="input"
              value={form.bank.accountNumber}
              onChange={(e) => setBank("accountNumber", e.target.value)}
            />
          </Field>
          <Field label="口座名義">
            <input
              className="input"
              value={form.bank.accountHolder}
              onChange={(e) => setBank("accountHolder", e.target.value)}
            />
          </Field>
        </Grid>
      </Section>

      <Section title="備考">
        <textarea
          className="input min-h-[80px]"
          value={form.notes}
          onChange={(e) => set("notes", e.target.value)}
        />
        <p className="mt-2 text-xs text-gray-400">
          ※ 顔写真は public/images/avatars/ に配置し、photoUrl
          に反映します（デモではプレースホルダーを使用）。
        </p>
      </Section>

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          キャンセル
        </button>
        <button className="btn-primary" disabled={saving}>
          {saving ? "保存中..." : employee ? "更新する" : "登録する"}
        </button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-2 text-sm font-semibold text-gray-700">{title}</h4>
      {children}
    </div>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>;
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}
