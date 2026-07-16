"use client";
import { useState } from "react";
import { ViewProps } from "./types";
import { formatDZD, getMonthlyEquivalent, frequencyLabel } from "@/lib/utils";
import { Plus, X, Wallet, TrendingUp, Calendar } from "lucide-react";

export default function IncomesView(props: ViewProps) {
  const { incomesList, membersList, hid, fetchAll, totalMonthlyIncome } = props;
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ label: "", amount: 0, frequency: "monthly", memberId: 0 });

  const annualIncome = totalMonthlyIncome * 12;

  const handleAdd = async () => {
    if (!form.label || !form.amount || !form.memberId) return;
    await fetch("/api/incomes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, householdId: hid }),
    });
    setShowAdd(false);
    setForm({ label: "", amount: 0, frequency: "monthly", memberId: 0 });
    fetchAll();
  };

  const deleteIncome = async (id: number) => {
    await fetch(`/api/incomes?id=${id}`, { method: "DELETE" });
    fetchAll();
  };

  // Group by member
  const grouped: Record<number, any[]> = {};
  incomesList.forEach((inc: any) => {
    if (!grouped[inc.memberId]) grouped[inc.memberId] = [];
    grouped[inc.memberId].push(inc);
  });

  return (
    <div className="space-y-4 pb-24 lg:pb-6 animate-fade-in">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="stat-card text-center">
          <div className="text-xs font-medium" style={{ color: "var(--color-text-tertiary)" }}>Mensuel</div>
          <div className="text-lg font-bold mt-1" style={{ color: "#2dd4a8" }}>{formatDZD(Math.round(totalMonthlyIncome))}</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-xs font-medium" style={{ color: "var(--color-text-tertiary)" }}>Annuel</div>
          <div className="text-lg font-bold mt-1" style={{ color: "var(--color-brand-500)" }}>{formatDZD(Math.round(annualIncome))}</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-xs font-medium" style={{ color: "var(--color-text-tertiary)" }}>Sources</div>
          <div className="text-lg font-bold mt-1" style={{ color: "var(--color-text-primary)" }}>{incomesList.length}</div>
        </div>
      </div>

      <button onClick={() => setShowAdd(true)} className="btn-primary w-full justify-center">
        <Plus size={16} /> Ajouter un revenu
      </button>

      {/* Grouped by member */}
      {Object.entries(grouped).map(([memberId, incs]) => {
        const member = membersList.find((m: any) => m.id === Number(memberId));
        const memberTotal = incs.reduce((s: number, i: any) => s + getMonthlyEquivalent(i.amount, i.frequency), 0);

        return (
          <div key={memberId} className="card-surface overflow-hidden">
            <div className="p-4 flex items-center gap-3" style={{ background: "var(--color-surface-secondary)" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold"
                style={{ background: "linear-gradient(135deg, #5c7cfa, #4263eb)", color: "white" }}>
                {member?.name?.[0]?.toUpperCase() || "?"}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-sm" style={{ color: "var(--color-text-primary)" }}>{member?.name || "Inconnu"}</div>
                <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>{formatDZD(Math.round(memberTotal))}/mois</div>
              </div>
            </div>
            <div className="p-4 space-y-2">
              {incs.map((inc: any) => (
                <div key={inc.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "var(--color-surface-secondary)" }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(45,212,168,0.12)" }}>
                    <Wallet size={14} style={{ color: "#2dd4a8" }} />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium" style={{ color: "var(--color-text-primary)" }}>{inc.label}</div>
                    <div className="text-xs flex items-center gap-1" style={{ color: "var(--color-text-tertiary)" }}>
                      <Calendar size={10} /> {frequencyLabel(inc.frequency)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm" style={{ color: "#2dd4a8" }}>{formatDZD(inc.amount)}</div>
                    {inc.frequency !== "monthly" && (
                      <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>≈ {formatDZD(Math.round(getMonthlyEquivalent(inc.amount, inc.frequency)))}/mois</div>
                    )}
                  </div>
                  <button onClick={() => deleteIncome(inc.id)}>
                    <X size={14} style={{ color: "var(--color-text-tertiary)" }} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {incomesList.length === 0 && (
        <div className="text-center py-12" style={{ color: "var(--color-text-tertiary)" }}>
          <TrendingUp size={32} className="mx-auto mb-2 opacity-40" />
          <p className="text-sm">Aucun revenu ajouté</p>
        </div>
      )}

      {/* Add income modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg" style={{ color: "var(--color-text-primary)" }}>Nouveau revenu</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} style={{ color: "var(--color-text-secondary)" }} /></button>
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              {["Salaire", "Prime", "Freelance", "Retraite", "Allocation", "Location", "Autre"].map((s) => (
                <button key={s} onClick={() => setForm({ ...form, label: s })}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium"
                  style={{
                    background: form.label === s ? "var(--color-brand-500)" : "var(--color-surface-tertiary)",
                    color: form.label === s ? "white" : "var(--color-text-secondary)",
                  }}>
                  {s}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              <input type="text" placeholder="Label" className="input-field" value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })} />
              <input type="number" placeholder="Montant (DA)" className="input-field" value={form.amount || ""}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
              <select className="input-field" value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                <option value="monthly">Mensuel</option>
                <option value="weekly">Hebdomadaire</option>
                <option value="biweekly">Bimensuel</option>
                <option value="annual">Annuel</option>
              </select>
              <select className="input-field" value={form.memberId}
                onChange={(e) => setForm({ ...form, memberId: Number(e.target.value) })}>
                <option value={0}>Sélectionner un membre</option>
                {membersList.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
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
