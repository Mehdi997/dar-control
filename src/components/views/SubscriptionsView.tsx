"use client";
import { useState } from "react";
import { ViewProps } from "./types";
import { formatDZD, subscriptionSuggestions } from "@/lib/utils";
import { Plus, X, CreditCard, ToggleLeft, ToggleRight } from "lucide-react";

export default function SubscriptionsView(props: ViewProps) {
  const { subsList, membersList, hid, fetchAll } = props;
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", amount: 0, renewalDate: "", memberId: 0 });

  const activeSubs = subsList.filter((s: any) => s.active);
  const totalMonthly = activeSubs.reduce((s: number, sub: any) => s + sub.amount, 0);

  const handleAdd = async () => {
    if (!form.name || !form.amount) return;
    await fetch("/api/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, householdId: hid, memberId: form.memberId || null }),
    });
    setShowAdd(false);
    setForm({ name: "", amount: 0, renewalDate: "", memberId: 0 });
    fetchAll();
  };

  const toggleActive = async (sub: any) => {
    await fetch("/api/subscriptions", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: sub.id, active: !sub.active }),
    });
    fetchAll();
  };

  const deleteSub = async (id: number) => {
    await fetch(`/api/subscriptions?id=${id}`, { method: "DELETE" });
    fetchAll();
  };

  return (
    <div className="space-y-4 pb-24 lg:pb-6 animate-fade-in">
      <div className="grid grid-cols-2 gap-3">
        <div className="stat-card text-center">
          <div className="text-xs font-medium" style={{ color: "var(--color-text-tertiary)" }}>Total mensuel</div>
          <div className="text-xl font-bold mt-1" style={{ color: "var(--color-text-primary)" }}>{formatDZD(totalMonthly)}</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-xs font-medium" style={{ color: "var(--color-text-tertiary)" }}>Abonnements actifs</div>
          <div className="text-xl font-bold mt-1" style={{ color: "var(--color-brand-500)" }}>{activeSubs.length}</div>
        </div>
      </div>

      <button onClick={() => setShowAdd(true)} className="btn-primary w-full justify-center">
        <Plus size={16} /> Ajouter un abonnement
      </button>

      <div className="space-y-2">
        {subsList.map((sub: any) => {
          const member = membersList.find((m: any) => m.id === sub.memberId);
          return (
            <div key={sub.id} className="card-surface p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                style={{ background: sub.active ? "rgba(92,124,250,0.1)" : "var(--color-surface-tertiary)" }}>
                🔄
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm" style={{
                  color: "var(--color-text-primary)",
                  opacity: sub.active ? 1 : 0.5,
                }}>{sub.name}</div>
                <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                  {member ? member.name : "Non assigné"}
                  {sub.renewalDate && ` • Renouvellement: ${sub.renewalDate}`}
                </div>
              </div>
              <span className="font-bold text-sm" style={{ color: "var(--color-text-primary)" }}>{formatDZD(sub.amount)}</span>
              <button onClick={() => toggleActive(sub)}>
                {sub.active ? <ToggleRight size={24} style={{ color: "#2dd4a8" }} /> : <ToggleLeft size={24} style={{ color: "var(--color-text-tertiary)" }} />}
              </button>
              <button onClick={() => deleteSub(sub.id)}>
                <X size={16} style={{ color: "var(--color-text-tertiary)" }} />
              </button>
            </div>
          );
        })}
        {subsList.length === 0 && (
          <div className="text-center py-12" style={{ color: "var(--color-text-tertiary)" }}>
            <CreditCard size={32} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">Aucun abonnement</p>
          </div>
        )}
      </div>

      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg" style={{ color: "var(--color-text-primary)" }}>Nouvel abonnement</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} style={{ color: "var(--color-text-secondary)" }} /></button>
            </div>
            {/* Quick suggestions */}
            <div className="flex flex-wrap gap-2 mb-4">
              {subscriptionSuggestions.map((s) => (
                <button key={s} onClick={() => setForm({ ...form, name: s })}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
                  style={{
                    background: form.name === s ? "var(--color-brand-500)" : "var(--color-surface-tertiary)",
                    color: form.name === s ? "white" : "var(--color-text-secondary)",
                  }}>
                  {s}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              <input type="text" placeholder="Nom" className="input-field" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input type="number" placeholder="Montant mensuel (DA)" className="input-field" value={form.amount || ""}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
              <input type="date" placeholder="Date de renouvellement" className="input-field" value={form.renewalDate}
                onChange={(e) => setForm({ ...form, renewalDate: e.target.value })} />
              <select className="input-field" value={form.memberId}
                onChange={(e) => setForm({ ...form, memberId: Number(e.target.value) })}>
                <option value={0}>Membre (optionnel)</option>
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
