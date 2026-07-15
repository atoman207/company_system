import type {
  AdvanceStatus,
  DocumentType,
  EmploymentType,
  Gender,
  PersonStatus,
} from "./types";

// Central place for Japanese display labels so screens stay consistent.

export const personStatusLabels: Record<PersonStatus, string> = {
  applicant: "応募者",
  employed: "在籍",
  retired: "退職",
};

export const employmentTypeLabels: Record<EmploymentType, string> = {
  dispatch: "派遣",
  referral: "紹介予定派遣",
  contract: "契約社員",
  parttime: "アルバイト",
  fulltime: "正社員",
};

export const genderLabels: Record<Gender, string> = {
  male: "男性",
  female: "女性",
  other: "その他",
};

export const advanceStatusLabels: Record<AdvanceStatus, string> = {
  pending: "申請中",
  approved: "承認済",
  rejected: "却下",
  paid: "支払済",
  repaid: "返済済",
};

export const documentTypeLabels: Record<DocumentType, string> = {
  residence_card: "在留カード",
  drivers_license: "運転免許証",
  passport: "パスポート",
  my_number: "マイナンバーカード",
  health_insurance: "健康保険証",
  contract: "雇用契約書",
  other: "その他",
};

export const roleLabels: Record<"admin" | "user", string> = {
  admin: "管理者",
  user: "一般ユーザー",
};

// Tailwind badge color classes keyed by status.
export const personStatusColors: Record<PersonStatus, string> = {
  applicant: "bg-amber-100 text-amber-800",
  employed: "bg-emerald-100 text-emerald-800",
  retired: "bg-gray-200 text-gray-700",
};

export const advanceStatusColors: Record<AdvanceStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-blue-100 text-blue-800",
  rejected: "bg-red-100 text-red-800",
  paid: "bg-emerald-100 text-emerald-800",
  repaid: "bg-gray-200 text-gray-700",
};
