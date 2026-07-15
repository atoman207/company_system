import { requireUser } from "@/lib/auth";
import { db, newId } from "@/lib/db";
import { handle, ok } from "@/lib/api";
import type { Employee } from "@/lib/types";

export async function GET() {
  return handle(async () => {
    requireUser();
    const rows = db
      .listEmployees()
      .slice()
      .sort((a, b) => a.code.localeCompare(b.code));
    return ok(rows);
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    requireUser();
    const body = (await req.json()) as Partial<Employee>;
    const now = new Date().toISOString();
    const employees = db.listEmployees();

    const employee: Employee = {
      id: newId("emp"),
      code: body.code?.trim() || `S-${String(employees.length + 1).padStart(4, "0")}`,
      lastName: body.lastName ?? "",
      firstName: body.firstName ?? "",
      lastNameKana: body.lastNameKana ?? "",
      firstNameKana: body.firstNameKana ?? "",
      gender: body.gender ?? "male",
      birthDate: body.birthDate ?? "",
      nationality: body.nationality ?? "日本",
      status: body.status ?? "applicant",
      employmentType: body.employmentType ?? "dispatch",
      phone: body.phone ?? "",
      email: body.email ?? "",
      postalCode: body.postalCode ?? "",
      address: body.address ?? "",
      dispatchCompany: body.dispatchCompany ?? "",
      position: body.position ?? "",
      hireDate: body.hireDate ?? null,
      retireDate: body.retireDate ?? null,
      hourlyWage: Number(body.hourlyWage ?? 0),
      bank: body.bank ?? {
        bankName: "",
        branchName: "",
        accountType: "普通",
        accountNumber: "",
        accountHolder: "",
      },
      emergencyContactName: body.emergencyContactName ?? "",
      emergencyContactPhone: body.emergencyContactPhone ?? "",
      photoUrl: body.photoUrl || "/images/avatars/placeholder.svg",
      notes: body.notes ?? "",
      createdAt: now,
      updatedAt: now,
    };

    employees.push(employee);
    db.saveEmployees(employees);
    return ok(employee);
  });
}
