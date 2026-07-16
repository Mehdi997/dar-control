import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { household, members, incomes, budgets } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentMonth } from "@/lib/utils";

export async function GET() {
  const rows = await db.select().from(household).limit(1);
  if (rows.length === 0) {
    return NextResponse.json(null);
  }
  return NextResponse.json(rows[0]);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, currency, weeklyGroceryBudget, leisureBudget, healthBudget,
    clothingBudget, childrenBudget, homeBudget, transportBudget, customCategories,
    membersList, vehicleCount } = body;

  // Create household
  const [h] = await db.insert(household).values({
    name: name || "Ma Maison",
    currency: currency || "DZD",
    setupComplete: true,
    weeklyGroceryBudget: weeklyGroceryBudget || 0,
    leisureBudget: leisureBudget || 0,
    healthBudget: healthBudget || 0,
    clothingBudget: clothingBudget || 0,
    childrenBudget: childrenBudget || 0,
    homeBudget: homeBudget || 0,
    transportBudget: transportBudget || 0,
    customCategories: customCategories || [],
  }).returning();

  // Create members
  if (membersList && Array.isArray(membersList)) {
    for (const m of membersList) {
      const [member] = await db.insert(members).values({
        householdId: h.id,
        name: m.name,
        role: m.role,
      }).returning();

      // Create incomes for this member
      if (m.incomes && Array.isArray(m.incomes)) {
        for (const inc of m.incomes) {
          if (inc.amount > 0) {
            await db.insert(incomes).values({
              householdId: h.id,
              memberId: member.id,
              label: inc.label,
              amount: inc.amount,
              frequency: inc.frequency || "monthly",
            });
          }
        }
      }
    }
  }

  // Create default budgets
  const month = getCurrentMonth();
  const defaultBudgets = [
    { category: "Courses", allocated: weeklyGroceryBudget ? weeklyGroceryBudget * 4.33 : 0 },
    { category: "Loisirs", allocated: leisureBudget || 0 },
    { category: "Santé", allocated: healthBudget || 0 },
    { category: "Vêtements", allocated: clothingBudget || 0 },
    { category: "Enfants", allocated: childrenBudget || 0 },
    { category: "Maison", allocated: homeBudget || 0 },
    { category: "Transport", allocated: transportBudget || 0 },
  ];

  for (const b of defaultBudgets) {
    if (b.allocated > 0) {
      await db.insert(budgets).values({
        householdId: h.id,
        category: b.category,
        allocated: b.allocated,
        month,
      });
    }
  }

  return NextResponse.json(h);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...updates } = body;
  const [updated] = await db.update(household).set(updates).where(eq(household.id, id)).returning();
  return NextResponse.json(updated);
}
