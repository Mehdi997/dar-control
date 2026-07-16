"use client";
import { useState } from "react";
import { ViewProps } from "./types";
import { formatDZD, groceryCategories, getCurrentWeek } from "@/lib/utils";
import { Plus, X, ShoppingCart, Check, Star, StarOff } from "lucide-react";

export default function GroceriesView(props: ViewProps) {
  const { groceriesList, hid, household, fetchAll } = props;
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", category: "Fruits", amount: 0 });
  const [filterCat, setFilterCat] = useState("all");

  const weeklyBudget = household.weeklyGroceryBudget || 0;
  const purchased = groceriesList.filter((g: any) => g.purchased);
  const spent = purchased.reduce((s: number, g: any) => s + (g.amount || 0), 0);
  const remaining = Math.max(0, weeklyBudget - spent);

  const filtered = filterCat === "all" ? groceriesList :
    filterCat === "favorites" ? groceriesList.filter((g: any) => g.favorite) :
    groceriesList.filter((g: any) => g.category === filterCat);

  const handleAdd = async () => {
    if (!form.name) return;
    await fetch("/api/groceries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, householdId: hid, weekOf: getCurrentWeek() }),
    });
    setShowAdd(false);
    setForm({ name: "", category: "Fruits", amount: 0 });
    fetchAll();
  };

  const togglePurchased = async (item: any) => {
    await fetch("/api/groceries", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, purchased: !item.purchased }),
    });
    fetchAll();
  };

  const toggleFavorite = async (item: any) => {
    await fetch("/api/groceries", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, favorite: !item.favorite }),
    });
    fetchAll();
  };

  const deleteItem = async (id: number) => {
    await fetch(`/api/groceries?id=${id}`, { method: "DELETE" });
    fetchAll();
  };

  return (
    <div className="space-y-4 pb-24 lg:pb-6 animate-fade-in">
      {/* Budget summary */}
      <div className="card-surface p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold" style={{ color: "var(--color-text-primary)" }}>Budget courses</h3>
          <span className="text-xs font-medium px-2 py-1 rounded-lg" style={{ background: "var(--color-surface-tertiary)", color: "var(--color-text-secondary)" }}>
            Cette semaine
          </span>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Budget</div>
            <div className="text-lg font-bold" style={{ color: "var(--color-text-primary)" }}>{formatDZD(weeklyBudget)}</div>
          </div>
          <div>
            <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Dépensé</div>
            <div className="text-lg font-bold" style={{ color: "#f87171" }}>{formatDZD(spent)}</div>
          </div>
          <div>
            <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Restant</div>
            <div className="text-lg font-bold" style={{ color: "#2dd4a8" }}>{formatDZD(remaining)}</div>
          </div>
        </div>
        <div className="progress-bar mt-3">
          <div className="progress-bar-fill" style={{
            width: `${Math.min(100, (spent / Math.max(1, weeklyBudget)) * 100)}%`,
            background: spent > weeklyBudget ? "linear-gradient(90deg, #f87171, #ef4444)" : "linear-gradient(90deg, #2dd4a8, #10b981)",
          }} />
        </div>
      </div>

      {/* Filter & Add */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[{ key: "all", label: "Tout" }, { key: "favorites", label: "⭐ Favoris" },
          ...groceryCategories.map((c) => ({ key: c, label: c }))
        ].map((f) => (
          <button key={f.key} onClick={() => setFilterCat(f.key)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap"
            style={{
              background: filterCat === f.key ? "var(--color-brand-500)" : "var(--color-surface-tertiary)",
              color: filterCat === f.key ? "white" : "var(--color-text-secondary)",
            }}>
            {f.label}
          </button>
        ))}
      </div>

      <button onClick={() => setShowAdd(true)} className="btn-primary w-full justify-center">
        <Plus size={16} /> Ajouter un article
      </button>

      {/* List */}
      <div className="space-y-2">
        {filtered.map((item: any) => (
          <div key={item.id} className="card-surface p-3 flex items-center gap-3">
            <button onClick={() => togglePurchased(item)}
              className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{
                background: item.purchased ? "#2dd4a8" : "transparent",
                border: item.purchased ? "none" : "2px solid var(--color-border-light)",
              }}>
              {item.purchased && <Check size={14} className="text-white" />}
            </button>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium" style={{
                color: "var(--color-text-primary)",
                textDecoration: item.purchased ? "line-through" : "none",
                opacity: item.purchased ? 0.5 : 1,
              }}>{item.name}</div>
              <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>{item.category}</div>
            </div>
            {item.amount > 0 && (
              <span className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>{formatDZD(item.amount)}</span>
            )}
            <button onClick={() => toggleFavorite(item)}>
              {item.favorite ? <Star size={16} style={{ color: "#fbbf24" }} fill="#fbbf24" /> : <StarOff size={16} style={{ color: "var(--color-text-tertiary)" }} />}
            </button>
            <button onClick={() => deleteItem(item.id)}>
              <X size={16} style={{ color: "var(--color-text-tertiary)" }} />
            </button>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12" style={{ color: "var(--color-text-tertiary)" }}>
            <ShoppingCart size={32} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">Aucun article</p>
          </div>
        )}
      </div>

      {/* Add modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg" style={{ color: "var(--color-text-primary)" }}>Nouvel article</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} style={{ color: "var(--color-text-secondary)" }} /></button>
            </div>
            <div className="space-y-3">
              <input type="text" placeholder="Nom du produit" className="input-field" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <select className="input-field" value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {groceryCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="number" placeholder="Prix estimé (DA)" className="input-field" value={form.amount || ""}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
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
