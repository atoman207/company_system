import { NextResponse } from "next/server";
import { AuthError, requireRole, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { handle, ok } from "@/lib/api";
import type { Advance, AdvanceStatus } from "@/lib/types";

type Ctx = { params: { id: string } };

// Status changes that decide the fate of money require administrator rights.
const ADMIN_ONLY_STATUS: AdvanceStatus[] = ["approved", "rejected"];

export async function GET(_req: Request, { params }: Ctx) {
  return handle(async () => {
    requireUser();
    const row = db.findAdvance(params.id);
    if (!row)
      return NextResponse.json({ error: "対象が見つかりません" }, { status: 404 });
    return ok(row);
  });
}

export async function PUT(req: Request, { params }: Ctx) {
  return handle(async () => {
    const user = requireUser();
    const rows = db.listAdvances();
    const idx = rows.findIndex((a) => a.id === params.id);
    if (idx === -1)
      return NextResponse.json({ error: "対象が見つかりません" }, { status: 404 });

    const patch = (await req.json()) as Partial<Advance>;
    const current = rows[idx];

    // Guard approval/rejection behind the admin role.
    if (
      patch.status &&
      patch.status !== current.status &&
      ADMIN_ONLY_STATUS.includes(patch.status) &&
      user.role !== "admin"
    ) {
      throw new AuthError("承認・却下は管理者のみ実行できます", 403);
    }

    const updated: Advance = {
      ...current,
      ...patch,
      id: current.id,
      amount: patch.amount != null ? Number(patch.amount) : current.amount,
    };

    // Stamp approver info when moving into an approved/rejected state.
    if (
      patch.status &&
      ADMIN_ONLY_STATUS.includes(patch.status) &&
      patch.status !== current.status
    ) {
      updated.approvedBy = user.id;
      updated.approvedDate = new Date().toISOString().slice(0, 10);
    }
    // Stamp payment date when marked as paid.
    if (patch.status === "paid" && current.status !== "paid" && !updated.paymentDate) {
      updated.paymentDate = new Date().toISOString().slice(0, 10);
    }

    rows[idx] = updated;
    db.saveAdvances(rows);
    return ok(updated);
  });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  return handle(async () => {
    requireRole("admin");
    db.saveAdvances(db.listAdvances().filter((a) => a.id !== params.id));
    return ok({ deleted: true });
  });
}
