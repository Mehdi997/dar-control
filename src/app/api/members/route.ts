import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { members, incomes, expenses } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const hid = req.nextUrl.searchParams.get("householdId");
  if (!hid) return NextResponse.json([]);
  const rows = await db.select().from(members).where(eq(members.householdId, Number(hid)));
  
  // Get incomes and expenses for each member
  const result = [];
  for (const m of rows) {
    const memberIncomes = await db.select().from(incomes).where(eq(incomes.memberId, m.id));
    const memberExpenses = await db.select().from(expenses).where(eq(expenses.memberId, m.id));
    result.push({ ...m, incomes: memberIncomes, expenses: memberExpenses });
  }
  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const [row] = await db.insert(members).values(body).returning();
  return NextResponse.json(row);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...updates } = body;
  const [row] = await db.update(members).set(updates).where(eq(members.id, id)).returning();
  return NextResponse.json(row);
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(members).where(eq(members.id, Number(id)));
  return NextResponse.json({ ok: true });
}
