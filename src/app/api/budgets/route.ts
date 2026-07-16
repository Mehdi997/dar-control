import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { budgets } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const hid = req.nextUrl.searchParams.get("householdId");
  const month = req.nextUrl.searchParams.get("month");
  if (!hid) return NextResponse.json([]);
  
  if (month) {
    const rows = await db.select().from(budgets).where(
      and(eq(budgets.householdId, Number(hid)), eq(budgets.month, month))
    );
    return NextResponse.json(rows);
  }
  
  const rows = await db.select().from(budgets).where(eq(budgets.householdId, Number(hid)));
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const [row] = await db.insert(budgets).values(body).returning();
  return NextResponse.json(row);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...updates } = body;
  const [row] = await db.update(budgets).set(updates).where(eq(budgets.id, id)).returning();
  return NextResponse.json(row);
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(budgets).where(eq(budgets.id, Number(id)));
  return NextResponse.json({ ok: true });
}
