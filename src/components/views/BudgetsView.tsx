"use client";
import { useState } from "react";
import { ViewProps } from "./types";
import { formatDZD, getCurrentMonth, budgetCategories } from "@/lib/utils";
import { Plus, X, Target } from "lucide-react";

export default function BudgetsView(props: ViewProps) {
  const { budgetsList, expensesList, hid, fetchAll } = props;
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ category: "Courses", allocated: 0 });

  const month = getCurrentMonth();

  const handleAdd = async () => {
    if (!form.category || !form.allocated) return;
    await fetch("/api/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, householdId: hid, month }),
    });
    setShowAdd(false);
    setForm({ category: "Courses", allocated: 0 });
    fetchAll();
  };

  const deleteBudget = async (id: number) => {
    await fetch(`/api/budgets?id=${id}`, { method: "DELETE" });
    fetchAll();
  };

  return (
    <div className="space-y-4 pb-24 lg:pb-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold" style={{ color: "var(--color-text-primary)" }}>Budgets du mois</h2>
          <p className="text-sm" style={{ color: "var(--color-text-tertiary)" }}>
            {new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}
          </p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus size={16} /> Ajouter
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {budgetsList.map((budget: any) => {
          const spent = expensesList
            .filter((e: any) => e.category === budget.category && e.date.startsWith(month))
            .reduce((s: number, e: any) => s + e.amount, 0);
          const pct = Math.round((spent / Math.max(1, budget.allocated)) * 100);
          const isOver = pct > 100;

          return (
            <div key={budget.id} className="card-surface p-5">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold" style={{ color: "var(--color-text-primary)" }}>{budget.category}</h4>
                <button onClick={() => deleteBudget(budget.id)}>
                  <X size={14} style={{ color: "var(--color-text-tertiary)" }} />
                </button>
              </div>

              <div className="flex items-end justify-between mb-2">
                <div>
                  <div className="text-2xl font-bold" style={{ color: isOver ? "#f87171" : "var(--color-text-primary)" }}>
                    {pct}%
                  </div>
                  <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                    {formatDZD(spent)} / {formatDZD(budget.allocated)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold" style={{ color: isOver ? "#f87171" : "#2dd4a8" }}>
                    {isOver ? "-" : ""}{formatDZD(Math.abs(budget.allocated - spent))}
                  </div>
                  <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                    {isOver ? "dépassé" : "restant"}
                  </div>
                </div>
              </div>

              <div className="progress-bar h-2">
                <div className="progress-bar-fill" style={{
                  width: `${Math.min(100, pct)}%`,
                  background: isOver ? "linear-gradient(90deg, #f87171, #ef4444)" :
                    pct > 70 ? "linear-gradient(90deg, #fbbf24, #f59e0b)" :
                      "linear-gradient(90deg, #2dd4a8, #10b981)",
                }} />
              </div>
            </div>
          );
        })}
      </div>

      {budgetsList.length === 0 && (
        <div className="text-center py-12" style={{ color: "var(--color-text-tertiary)" }}>
          <Target size={32} className="mx-auto mb-2 opacity-40" />
          <p className="text-sm">Aucun budget défini</p>
        </div>
      )}

      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg" style={{ color: "var(--color-text-primary)" }}>Nouveau budget</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} style={{ color: "var(--color-text-secondary)" }} /></button>
            </div>
            <div className="space-y-3">
              <select className="input-field" value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {budgetCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="number" placeholder="Montant alloué (DA)" className="input-field" value={form.allocated || ""}
                onChange={(e) => setForm({ ...form, allocated: Number(e.target.value) })} />
              <button onClick={handleAdd} className="btn-primary w-full justify-center">
                <Plus size={16} /> Ajouter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
