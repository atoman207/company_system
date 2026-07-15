// ---------------------------------------------------------------------------
// Domain types for the staffing agency in-house system
// ---------------------------------------------------------------------------

export type Role = "admin" | "user";

export interface User {
  id: string;
  username: string;
  /** Demo only: stored as plain text. Replace with a hash in production. */
  password: string;
  name: string;
  role: Role;
  active: boolean;
  createdAt: string;
}

/** A user object safe to expose to the client (no password). */
export type PublicUser = Omit<User, "password">;

// --- Personnel registry ----------------------------------------------------

/** 応募者 / 在籍 / 退職 */
export type PersonStatus = "applicant" | "employed" | "retired";

/** 派遣 / 紹介予定派遣 / 請負 / アルバイト / 契約社員 */
export type EmploymentType =
  | "dispatch"
  | "referral"
  | "contract"
  | "parttime"
  | "fulltime";

export type Gender = "male" | "female" | "other";

export interface BankAccount {
  bankName: string;
  branchName: string;
  accountType: "普通" | "当座";
  accountNumber: string;
  accountHolder: string;
}

export interface Employee {
  id: string;
  /** 管理番号 (management/staff number) */
  code: string;
  lastName: string;
  firstName: string;
  lastNameKana: string;
  firstNameKana: string;
  gender: Gender;
  birthDate: string; // YYYY-MM-DD
  nationality: string; // 国籍
  status: PersonStatus;
  employmentType: EmploymentType;
  phone: string;
  email: string;
  postalCode: string;
  address: string;
  /** 派遣先企業 */
  dispatchCompany: string;
  /** 職種 */
  position: string;
  hireDate: string | null;
  retireDate: string | null;
  /** 時給 (JPY) */
  hourlyWage: number;
  bank: BankAccount;
  emergencyContactName: string;
  emergencyContactPhone: string;
  /** public/images/... path to the person's photo */
  photoUrl: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

// --- Advance payments (前払い / 給与前払い) ---------------------------------

export type AdvanceStatus =
  | "pending" // 申請中
  | "approved" // 承認済
  | "rejected" // 却下
  | "paid" // 支払済
  | "repaid"; // 返済（控除）済

export interface Advance {
  id: string;
  employeeId: string;
  /** 金額 (JPY) */
  amount: number;
  requestDate: string;
  /** 事由 */
  reason: string;
  status: AdvanceStatus;
  approvedBy: string | null; // user id
  approvedDate: string | null;
  paymentDate: string | null;
  /** 控除予定月 (YYYY-MM) — the payroll month the advance is deducted from */
  repaymentMonth: string;
  notes: string;
  createdAt: string;
}

// --- Documents (在留カード・運転免許証など) ---------------------------------

export type DocumentType =
  | "residence_card" // 在留カード
  | "drivers_license" // 運転免許証
  | "passport" // パスポート
  | "my_number" // マイナンバーカード
  | "health_insurance" // 健康保険証
  | "contract" // 雇用契約書
  | "other"; // その他

export interface PersonDocument {
  id: string;
  employeeId: string;
  type: DocumentType;
  /** 書類番号 (e.g. residence card number, license number) */
  number: string;
  issueDate: string | null;
  /** 有効期限 — critical for residence cards */
  expiryDate: string | null;
  /** public/images/documents/... path to the scanned image */
  fileUrl: string;
  notes: string;
  createdAt: string;
}
