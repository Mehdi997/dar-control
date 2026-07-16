"use client";
import { useState } from "react";
import { ViewProps } from "./types";
import { formatDZD, getMonthlyEquivalent } from "@/lib/utils";
import { Plus, X, Users, Wallet, TrendingDown } from "lucide-react";

export default function MembersView(props: ViewProps) {
  const { membersList, incomesList, expensesList, billsList, hid, fetchAll } = props;
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", role: "adult" });

  const handleAdd = async () => {
    if (!form.name) return;
    await fetch("/api/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, householdId: hid }),
    });
    setShowAdd(false);
    setForm({ name: "", role: "adult" });
    fetchAll();
  };

  const deleteMember = async (id: number) => {
    await fetch(`/api/members?id=${id}`, { method: "DELETE" });
    fetchAll();
  };

  return (
    <div className="space-y-4 pb-24 lg:pb-6 animate-fade-in">
      <button onClick={() => setShowAdd(true)} className="btn-primary w-full justify-center">
        <Plus size={16} /> Ajouter un membre
      </button>

      <div className="grid gap-4 sm:grid-cols-2">
        {membersList.map((m: any) => {
          const memberIncomes = incomesList.filter((i: any) => i.memberId === m.id);
          const totalIncome = memberIncomes.reduce((s: number, i: any) => s + getMonthlyEquivalent(i.amount, i.frequency), 0);
          const memberExpenses = expensesList.filter((e: any) => e.memberId === m.id);
          const totalExpenses = memberExpenses.reduce((s: number, e: any) => s + e.amount, 0);
          const assignedBills = billsList.filter((b: any) => b.responsibleMemberId === m.id);
          const totalBills = assignedBills.reduce((s: number, b: any) => s + getMonthlyEquivalent(b.amount, b.frequency), 0);

          return (
            <div key={m.id} className="card-surface p-5">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold"
                  style={{ background: m.role === "adult" ? "linear-gradient(135deg, #5c7cfa, #4263eb)" : "linear-gradient(135deg, #fbbf24, #f59e0b)", color: "white" }}>
                  {m.name ? m.name[0].toUpperCase() : "?"}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold" style={{ color: "var(--color-text-primary)" }}>{m.name}</h3>
                  <span className="badge badge-success text-xs">{m.role === "adult" ? "Adulte" : "Enfant"}</span>
                </div>
                <button onClick={() => deleteMember(m.id)}>
                  <X size={16} style={{ color: "var(--color-text-tertiary)" }} />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="text-center p-2 rounded-xl" style={{ background: "var(--color-surface-secondary)" }}>
                  <Wallet size={14} className="mx-auto mb-1" style={{ color: "#2dd4a8" }} />
                  <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Revenus</div>
                  <div className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>{formatDZD(totalIncome)}</div>
                </div>
                <div className="text-center p-2 rounded-xl" style={{ background: "var(--color-surface-secondary)" }}>
                  <TrendingDown size={14} className="mx-auto mb-1" style={{ color: "#f87171" }} />
                  <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Dépenses</div>
                  <div className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>{formatDZD(totalExpenses)}</div>
                </div>
                <div className="text-center p-2 rounded-xl" style={{ background: "var(--color-surface-secondary)" }}>
                  <Users size={14} className="mx-auto mb-1" style={{ color: "#5c7cfa" }} />
                  <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Factures</div>
                  <div className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>{formatDZD(totalBills)}</div>
                </div>
              </div>

              {/* Income list */}
              {memberIncomes.length > 0 && (
                <div className="mt-3 space-y-1">
                  {memberIncomes.map((inc: any) => (
                    <div key={inc.id} className="flex justify-between text-xs p-2 rounded-lg" style={{ background: "var(--color-surface-secondary)" }}>
                      <span style={{ color: "var(--color-text-secondary)" }}>{inc.label}</span>
                      <span className="font-semibold" style={{ color: "#2dd4a8" }}>{formatDZD(inc.amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {membersList.length === 0 && (
        <div className="text-center py-12" style={{ color: "var(--color-text-tertiary)" }}>
          <Users size={32} className="mx-auto mb-2 opacity-40" />
          <p className="text-sm">Aucun membre</p>
        </div>
      )}

      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg" style={{ color: "var(--color-text-primary)" }}>Nouveau membre</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} style={{ color: "var(--color-text-secondary)" }} /></button>
            </div>
            <div className="space-y-3">
              <input type="text" placeholder="Nom" className="input-field" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <select className="input-field" value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="adult">Adulte</option>
                <option value="child">Enfant</option>
              </select>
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
