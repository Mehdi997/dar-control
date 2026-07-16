"use client";
import { useState } from "react";
import { ViewProps } from "./types";
import { formatDZD } from "@/lib/utils";
import { Plus, X, PiggyBank, TrendingUp } from "lucide-react";

export default function SavingsView(props: ViewProps) {
  const { savingsList, hid, fetchAll } = props;
  const [showAdd, setShowAdd] = useState(false);
  const [showDeposit, setShowDeposit] = useState<any>(null);
  const [form, setForm] = useState({ name: "", targetAmount: 0, deadline: "" });
  const [depositAmount, setDepositAmount] = useState(0);

  const totalSaved = savingsList.reduce((s: number, g: any) => s + g.currentAmount, 0);
  const totalTarget = savingsList.reduce((s: number, g: any) => s + g.targetAmount, 0);

  const handleAdd = async () => {
    if (!form.name || !form.targetAmount) return;
    await fetch("/api/savings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, householdId: hid }),
    });
    setShowAdd(false);
    setForm({ name: "", targetAmount: 0, deadline: "" });
    fetchAll();
  };

  const handleDeposit = async () => {
    if (!showDeposit || !depositAmount) return;
    await fetch("/api/savings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: showDeposit.id, currentAmount: showDeposit.currentAmount + depositAmount }),
    });
    setShowDeposit(null);
    setDepositAmount(0);
    fetchAll();
  };

  const deleteGoal = async (id: number) => {
    await fetch(`/api/savings?id=${id}`, { method: "DELETE" });
    fetchAll();
  };

  return (
    <div className="space-y-4 pb-24 lg:pb-6 animate-fade-in">
      <div className="grid grid-cols-2 gap-3">
        <div className="stat-card text-center">
          <div className="text-xs font-medium" style={{ color: "var(--color-text-tertiary)" }}>Total épargné</div>
          <div className="text-xl font-bold mt-1" style={{ color: "#2dd4a8" }}>{formatDZD(totalSaved)}</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-xs font-medium" style={{ color: "var(--color-text-tertiary)" }}>Objectif total</div>
          <div className="text-xl font-bold mt-1" style={{ color: "var(--color-brand-500)" }}>{formatDZD(totalTarget)}</div>
        </div>
      </div>

      <button onClick={() => setShowAdd(true)} className="btn-primary w-full justify-center">
        <Plus size={16} /> Nouvel objectif
      </button>

      <div className="space-y-3">
        {savingsList.map((goal: any) => {
          const pct = Math.round((goal.currentAmount / Math.max(1, goal.targetAmount)) * 100);
          const isComplete = pct >= 100;

          return (
            <div key={goal.id} className="card-surface p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-bold" style={{ color: "var(--color-text-primary)" }}>{goal.name}</h4>
                  {goal.deadline && (
                    <span className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Échéance: {goal.deadline}</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setShowDeposit(goal); setDepositAmount(0); }} className="btn-secondary text-xs px-3 py-1.5">
                    <TrendingUp size={12} /> Ajouter
                  </button>
                  <button onClick={() => deleteGoal(goal.id)}>
                    <X size={14} style={{ color: "var(--color-text-tertiary)" }} />
                  </button>
                </div>
              </div>

              <div className="flex items-end justify-between mb-2">
                <div className="text-3xl font-bold" style={{ color: isComplete ? "#2dd4a8" : "var(--color-text-primary)" }}>
                  {pct}%
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>{formatDZD(goal.currentAmount)}</div>
                  <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>sur {formatDZD(goal.targetAmount)}</div>
                </div>
              </div>

              <div className="progress-bar h-3 rounded-lg">
                <div className="progress-bar-fill rounded-lg" style={{
                  width: `${Math.min(100, pct)}%`,
                  background: isComplete ? "linear-gradient(90deg, #2dd4a8, #10b981)" : "linear-gradient(90deg, #5c7cfa, #845ef7)",
                }} />
              </div>
            </div>
          );
        })}
      </div>

      {savingsList.length === 0 && (
        <div className="text-center py-12" style={{ color: "var(--color-text-tertiary)" }}>
          <PiggyBank size={32} className="mx-auto mb-2 opacity-40" />
          <p className="text-sm">Aucun objectif d&apos;épargne</p>
        </div>
      )}

      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg" style={{ color: "var(--color-text-primary)" }}>Nouvel objectif</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} style={{ color: "var(--color-text-secondary)" }} /></button>
            </div>
            <div className="space-y-3">
              <input type="text" placeholder="Nom (ex: Vacances, Voiture...)" className="input-field" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input type="number" placeholder="Montant cible (DA)" className="input-field" value={form.targetAmount || ""}
                onChange={(e) => setForm({ ...form, targetAmount: Number(e.target.value) })} />
              <input type="date" placeholder="Date limite" className="input-field" value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
              <button onClick={handleAdd} className="btn-primary w-full justify-center">
                <Plus size={16} /> Créer
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeposit && (
        <div className="modal-overlay" onClick={() => setShowDeposit(null)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg" style={{ color: "var(--color-text-primary)" }}>Ajouter à {showDeposit.name}</h3>
              <button onClick={() => setShowDeposit(null)}><X size={20} style={{ color: "var(--color-text-secondary)" }} /></button>
            </div>
            <div className="space-y-3">
              <input type="number" placeholder="Montant (DA)" className="input-field" value={depositAmount || ""}
                onChange={(e) => setDepositAmount(Number(e.target.value))} />
              <button onClick={handleDeposit} className="btn-primary w-full justify-center">
                <TrendingUp size={16} /> Déposer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
