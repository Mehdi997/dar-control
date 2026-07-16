"use client";
import { useState } from "react";
import { ViewProps } from "./types";
import { formatDZD, getMonthlyEquivalent, billCategories, frequencyLabel, statusLabel } from "@/lib/utils";
import { Plus, CheckCircle2, Clock, AlertCircle, X, Receipt, Info } from "lucide-react";

export default function BillsView(props: ViewProps) {
  const { billsList, membersList, hid, fetchAll } = props;
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", category: "Internet", amount: 0, frequency: "monthly", dueDate: "", responsibleMemberId: 0, status: "unpaid", notes: "" });
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all" ? billsList : billsList.filter((b: any) => b.status === filter);

  const handleAdd = async () => {
    if (!form.name || !form.amount) return;
    await fetch("/api/bills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, householdId: hid, responsibleMemberId: form.responsibleMemberId || null }),
    });
    setShowAdd(false);
    setForm({ name: "", category: "Internet", amount: 0, frequency: "monthly", dueDate: "", responsibleMemberId: 0, status: "unpaid", notes: "" });
    fetchAll();
  };

  const toggleStatus = async (bill: any) => {
    const next = bill.status === "paid" ? "unpaid" : "paid";
    await fetch("/api/bills", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: bill.id, status: next }),
    });
    fetchAll();
  };

  const deleteBill = async (id: number) => {
    await fetch(`/api/bills?id=${id}`, { method: "DELETE" });
    fetchAll();
  };

  const totalMonthly = billsList.reduce((s: number, b: any) => s + getMonthlyEquivalent(b.amount, b.frequency), 0);

  return (
    <div className="space-y-4 pb-24 lg:pb-6 animate-fade-in">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="stat-card text-center">
          <div className="text-xs font-medium" style={{ color: "var(--color-text-tertiary)" }}>Total mensuel</div>
          <div className="text-lg font-bold mt-1" style={{ color: "var(--color-text-primary)" }}>{formatDZD(Math.round(totalMonthly))}</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-xs font-medium" style={{ color: "var(--color-text-tertiary)" }}>À payer</div>
          <div className="text-lg font-bold mt-1" style={{ color: "#fbbf24" }}>{billsList.filter((b: any) => b.status === "unpaid").length}</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-xs font-medium" style={{ color: "var(--color-text-tertiary)" }}>Payées</div>
          <div className="text-lg font-bold mt-1" style={{ color: "#2dd4a8" }}>{billsList.filter((b: any) => b.status === "paid").length}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { key: "all", label: "Toutes" },
          { key: "unpaid", label: "À payer" },
          { key: "paid", label: "Payées" },
          { key: "overdue", label: "En retard" },
        ].map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className="px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all"
            style={{
              background: filter === f.key ? "var(--color-brand-500)" : "var(--color-surface-tertiary)",
              color: filter === f.key ? "white" : "var(--color-text-secondary)",
            }}>
            {f.label}
          </button>
        ))}
        <button onClick={() => setShowAdd(true)} className="btn-primary ml-auto whitespace-nowrap">
          <Plus size={16} /> Ajouter
        </button>
      </div>

      {/* Bill list */}
      <div className="space-y-2">
        {filtered.map((bill: any) => {
          const monthly = getMonthlyEquivalent(bill.amount, bill.frequency);
          const member = membersList.find((m: any) => m.id === bill.responsibleMemberId);
          return (
            <div key={bill.id} className="card-surface p-4">
              <div className="flex items-start gap-3">
                <button onClick={() => toggleStatus(bill)} className="mt-0.5">
                  {bill.status === "paid" ? (
                    <CheckCircle2 size={20} style={{ color: "#2dd4a8" }} />
                  ) : bill.status === "overdue" ? (
                    <AlertCircle size={20} style={{ color: "#f87171" }} />
                  ) : (
                    <Clock size={20} style={{ color: "#fbbf24" }} />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm" style={{ color: "var(--color-text-primary)", textDecoration: bill.status === "paid" ? "line-through" : "none" }}>
                      {bill.name}
                    </span>
                    <span className={`badge ${bill.status === "paid" ? "badge-success" : bill.status === "overdue" ? "badge-danger" : "badge-warning"}`}>
                      {statusLabel(bill.status)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                    <span>{bill.category}</span>
                    <span>•</span>
                    <span>{frequencyLabel(bill.frequency)}</span>
                    {member && <><span>•</span><span>{member.name}</span></>}
                  </div>
                  {bill.frequency !== "monthly" && (
                    <div className="flex items-center gap-1 mt-2 text-xs px-2 py-1 rounded-lg w-fit"
                      style={{ background: "rgba(92,124,250,0.08)", color: "var(--color-brand-500)" }}>
                      <Info size={12} /> Provisionner {formatDZD(Math.round(monthly))}/mois
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <div className="font-bold text-sm" style={{ color: "var(--color-text-primary)" }}>{formatDZD(bill.amount)}</div>
                  <button onClick={() => deleteBill(bill.id)} className="text-xs mt-1" style={{ color: "var(--color-text-tertiary)" }}>Supprimer</button>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12" style={{ color: "var(--color-text-tertiary)" }}>
            <Receipt size={32} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">Aucune facture</p>
          </div>
        )}
      </div>

      {/* Add modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg" style={{ color: "var(--color-text-primary)" }}>Nouvelle facture</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} style={{ color: "var(--color-text-secondary)" }} /></button>
            </div>
            <div className="space-y-3">
              <input type="text" placeholder="Nom de la facture" className="input-field" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <select className="input-field" value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {billCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Montant (DA)" className="input-field" value={form.amount || ""}
                  onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
                <select className="input-field" value={form.frequency}
                  onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                  <option value="monthly">Mensuel</option>
                  <option value="quarterly">Trimestriel</option>
                  <option value="biannual">Semestriel</option>
                  <option value="annual">Annuel</option>
                </select>
              </div>
              <input type="date" className="input-field" value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              <select className="input-field" value={form.responsibleMemberId}
                onChange={(e) => setForm({ ...form, responsibleMemberId: Number(e.target.value) })}>
                <option value={0}>Responsable (optionnel)</option>
                {membersList.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <textarea placeholder="Notes (optionnel)" className="input-field" rows={2} value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              <button onClick={handleAdd} className="btn-primary w-full justify-center">
                <Plus size={16} /> Ajouter la facture
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
