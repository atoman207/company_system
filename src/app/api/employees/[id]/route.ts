import { NextResponse } from "next/server";
import { requireRole, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { handle, ok } from "@/lib/api";
import type { Employee } from "@/lib/types";

type Ctx = { params: { id: string } };

export async function GET(_req: Request, { params }: Ctx) {
  return handle(async () => {
    requireUser();
    const emp = db.findEmployee(params.id);
    if (!emp)
      return NextResponse.json({ error: "対象が見つかりません" }, { status: 404 });
    return ok(emp);
  });
}

export async function PUT(req: Request, { params }: Ctx) {
  return handle(async () => {
    requireUser();
    const rows = db.listEmployees();
    const idx = rows.findIndex((e) => e.id === params.id);
    if (idx === -1)
      return NextResponse.json({ error: "対象が見つかりません" }, { status: 404 });

    const patch = (await req.json()) as Partial<Employee>;
    const updated: Employee = {
      ...rows[idx],
      ...patch,
      id: rows[idx].id, // never overwrite id
      hourlyWage:
        patch.hourlyWage != null ? Number(patch.hourlyWage) : rows[idx].hourlyWage,
      updatedAt: new Date().toISOString(),
    };
    rows[idx] = updated;
    db.saveEmployees(rows);
    return ok(updated);
  });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  return handle(async () => {
    // Deletion is an administrator-only operation.
    requireRole("admin");
    const rows = db.listEmployees();
    const next = rows.filter((e) => e.id !== params.id);
    db.saveEmployees(next);

    // Cascade: remove related advances and documents.
    db.saveAdvances(db.listAdvances().filter((a) => a.employeeId !== params.id));
    db.saveDocuments(db.listDocuments().filter((d) => d.employeeId !== params.id));

    return ok({ deleted: true });
  });
}
