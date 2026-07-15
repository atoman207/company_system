import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { handle } from "@/lib/api";
import { buildWorkbook, stamp, type ExcelRow } from "@/lib/excel";
import {
  advanceStatusLabels,
  documentTypeLabels,
  employmentTypeLabels,
  genderLabels,
  personStatusLabels,
} from "@/lib/labels";
import { formatDate } from "@/lib/format";

// GET /api/export?type=employees|advances|documents[&ids=a,b,c]
// When `ids` is supplied the export is limited to those rows so the file
// matches whatever the user has filtered on screen.
export async function GET(req: Request) {
  return handle(async () => {
    requireUser();
    const url = new URL(req.url);
    const type = url.searchParams.get("type") ?? "employees";
    const idsParam = url.searchParams.get("ids");
    const idFilter = idsParam ? new Set(idsParam.split(",").filter(Boolean)) : null;

    const employees = db.listEmployees();
    const empName = (id: string) => {
      const e = employees.find((x) => x.id === id);
      return e ? `${e.lastName} ${e.firstName}` : "(不明)";
    };
    const empCode = (id: string) => employees.find((x) => x.id === id)?.code ?? "";

    let rows: ExcelRow[] = [];
    let sheet = "データ";
    let filename = "export";

    if (type === "employees") {
      sheet = "人材台帳";
      filename = "personnel";
      rows = employees
        .filter((e) => !idFilter || idFilter.has(e.id))
        .map((e) => ({
          管理番号: e.code,
          氏名: `${e.lastName} ${e.firstName}`,
          フリガナ: `${e.lastNameKana} ${e.firstNameKana}`,
          性別: genderLabels[e.gender],
          生年月日: formatDate(e.birthDate),
          国籍: e.nationality,
          状態: personStatusLabels[e.status],
          雇用形態: employmentTypeLabels[e.employmentType],
          電話番号: e.phone,
          メール: e.email,
          郵便番号: e.postalCode,
          住所: e.address,
          派遣先: e.dispatchCompany,
          職種: e.position,
          入社日: formatDate(e.hireDate),
          退職日: formatDate(e.retireDate),
          時給: e.hourlyWage,
          銀行: e.bank.bankName,
          支店: e.bank.branchName,
          口座番号: e.bank.accountNumber,
          緊急連絡先: e.emergencyContactName,
          緊急連絡先電話: e.emergencyContactPhone,
          備考: e.notes,
        }));
    } else if (type === "advances") {
      sheet = "前払い一覧";
      filename = "advances";
      rows = db
        .listAdvances()
        .filter((a) => !idFilter || idFilter.has(a.id))
        .map((a) => ({
          管理番号: empCode(a.employeeId),
          氏名: empName(a.employeeId),
          申請日: formatDate(a.requestDate),
          金額: a.amount,
          事由: a.reason,
          状態: advanceStatusLabels[a.status],
          承認日: formatDate(a.approvedDate),
          支払日: formatDate(a.paymentDate),
          控除予定月: a.repaymentMonth,
          備考: a.notes,
        }));
    } else if (type === "documents") {
      sheet = "書類一覧";
      filename = "documents";
      rows = db
        .listDocuments()
        .filter((d) => !idFilter || idFilter.has(d.id))
        .map((d) => ({
          管理番号: empCode(d.employeeId),
          氏名: empName(d.employeeId),
          書類種別: documentTypeLabels[d.type],
          書類番号: d.number,
          発行日: formatDate(d.issueDate),
          有効期限: formatDate(d.expiryDate),
          備考: d.notes,
        }));
    } else {
      return NextResponse.json({ error: "不明なエクスポート種別" }, { status: 400 });
    }

    if (rows.length === 0) {
      // Keep an informative single row so the file is never empty.
      rows = [{ 情報: "対象データがありません" }];
    }

    const buffer = buildWorkbook(sheet, rows);
    const name = `${filename}_${stamp(new Date())}.xlsx`;
    // Wrap in a fresh Uint8Array so the value satisfies BodyInit for NextResponse.
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${name}"`,
      },
    });
  });
}
