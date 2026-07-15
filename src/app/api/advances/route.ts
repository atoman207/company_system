import { requireUser } from "@/lib/auth";
import { db, newId } from "@/lib/db";
import { handle, ok } from "@/lib/api";
import type { Advance } from "@/lib/types";

export async function GET() {
  return handle(async () => {
    requireUser();
    const rows = db
      .listAdvances()
      .slice()
      .sort((a, b) => b.requestDate.localeCompare(a.requestDate));
    return ok(rows);
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    requireUser();
    const body = (await req.json()) as Partial<Advance>;
    const advance: Advance = {
      id: newId("adv"),
      employeeId: body.employeeId ?? "",
      amount: Number(body.amount ?? 0),
      requestDate: body.requestDate ?? new Date().toISOString().slice(0, 10),
      reason: body.reason ?? "",
      status: body.status ?? "pending",
      approvedBy: null,
      approvedDate: null,
      paymentDate: null,
      repaymentMonth: body.repaymentMonth ?? "",
      notes: body.notes ?? "",
      createdAt: new Date().toISOString(),
    };
    const rows = db.listAdvances();
    rows.push(advance);
    db.saveAdvances(rows);
    return ok(advance);
  });
}
