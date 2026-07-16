"use client";
import { useState } from "react";
import { ViewProps } from "./types";
import { formatDZD } from "@/lib/utils";
import { Plus, X, Car, Fuel, Wrench, Shield, Gauge } from "lucide-react";

export default function VehiclesView(props: ViewProps) {
  const { vehiclesList, hid, fetchAll } = props;
  const [showAdd, setShowAdd] = useState(false);
  const [showLog, setShowLog] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", plate: "", mileage: 0, fuelBudget: 0, insuranceCompany: "", insuranceAmount: 0, insuranceExpiry: "" });
  const [logForm, setLogForm] = useState({ type: "fuel", amount: 0, mileage: 0, date: new Date().toISOString().split("T")[0], notes: "" });
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);

  const handleAdd = async () => {
    if (!form.name) return;
    await fetch("/api/vehicles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, householdId: hid }),
    });
    setShowAdd(false);
    setForm({ name: "", plate: "", mileage: 0, fuelBudget: 0, insuranceCompany: "", insuranceAmount: 0, insuranceExpiry: "" });
    fetchAll();
  };

  const addLog = async () => {
    if (!showLog || !logForm.amount) return;
    await fetch("/api/vehicle-logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...logForm, vehicleId: showLog }),
    });
    setShowLog(null);
    setLogForm({ type: "fuel", amount: 0, mileage: 0, date: new Date().toISOString().split("T")[0], notes: "" });
    fetchAll();
  };

  const deleteVehicle = async (id: number) => {
    await fetch(`/api/vehicles?id=${id}`, { method: "DELETE" });
    fetchAll();
  };

  return (
    <div className="space-y-4 pb-24 lg:pb-6 animate-fade-in">
      <button onClick={() => setShowAdd(true)} className="btn-primary w-full justify-center">
        <Plus size={16} /> Ajouter un véhicule
      </button>

      {vehiclesList.map((v: any) => {
        const logs = v.logs || [];
        const fuelLogs = logs.filter((l: any) => l.type === "fuel");
        const totalFuel = fuelLogs.reduce((s: number, l: any) => s + l.amount, 0);
        const totalMaintenance = logs.filter((l: any) => l.type !== "fuel").reduce((s: number, l: any) => s + l.amount, 0);

        return (
          <div key={v.id} className="card-surface overflow-hidden">
            <div className="p-5">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                  style={{ background: "linear-gradient(135deg, rgba(92,124,250,0.15), rgba(132,94,247,0.15))" }}>
                  🚗
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg" style={{ color: "var(--color-text-primary)" }}>{v.name}</h3>
                  <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                    {v.plate && <span>🔢 {v.plate}</span>}
                    {v.mileage > 0 && <span>📏 {v.mileage?.toLocaleString()} km</span>}
                  </div>
                </div>
                <button onClick={() => deleteVehicle(v.id)} className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                  <X size={16} />
                </button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="p-3 rounded-xl text-center" style={{ background: "var(--color-surface-secondary)" }}>
                  <Fuel size={16} className="mx-auto mb-1" style={{ color: "#fbbf24" }} />
                  <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Carburant</div>
                  <div className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>{formatDZD(totalFuel)}</div>
                </div>
                <div className="p-3 rounded-xl text-center" style={{ background: "var(--color-surface-secondary)" }}>
                  <Wrench size={16} className="mx-auto mb-1" style={{ color: "#5c7cfa" }} />
                  <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Entretien</div>
                  <div className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>{formatDZD(totalMaintenance)}</div>
                </div>
                <div className="p-3 rounded-xl text-center" style={{ background: "var(--color-surface-secondary)" }}>
                  <Shield size={16} className="mx-auto mb-1" style={{ color: "#2dd4a8" }} />
                  <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Assurance</div>
                  <div className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>{formatDZD(v.insuranceAmount || 0)}</div>
                </div>
              </div>

              {/* Fuel budget */}
              {v.fuelBudget > 0 && (
                <div className="mt-3">
                  <div className="flex justify-between text-xs mb-1" style={{ color: "var(--color-text-tertiary)" }}>
                    <span>Budget carburant</span>
                    <span>{formatDZD(totalFuel)} / {formatDZD(v.fuelBudget)}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-bar-fill" style={{
                      width: `${Math.min(100, (totalFuel / v.fuelBudget) * 100)}%`,
                      background: totalFuel > v.fuelBudget ? "#f87171" : "#2dd4a8",
                    }} />
                  </div>
                </div>
              )}

              {/* Insurance */}
              {v.insuranceExpiry && (
                <div className="mt-3 p-2.5 rounded-xl flex items-center gap-2" style={{ background: "rgba(92,124,250,0.08)" }}>
                  <Shield size={14} style={{ color: "var(--color-brand-500)" }} />
                  <span className="text-xs" style={{ color: "var(--color-brand-500)" }}>
                    Assurance expire le {v.insuranceExpiry} {v.insuranceCompany && `(${v.insuranceCompany})`}
                  </span>
                </div>
              )}

              <button onClick={() => { setShowLog(v.id); setSelectedVehicle(v); }} className="btn-secondary w-full mt-3 justify-center">
                <Plus size={14} /> Ajouter une entrée
              </button>
            </div>

            {/* Logs */}
            {logs.length > 0 && (
              <div className="border-t" style={{ borderColor: "var(--color-border-light)" }}>
                <div className="p-4 space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--color-text-tertiary)" }}>
                    Historique récent
                  </h4>
                  {logs.slice(-5).reverse().map((log: any) => (
                    <div key={log.id} className="flex items-center gap-3 text-sm">
                      <span>{log.type === "fuel" ? "⛽" : log.type === "oil_change" ? "🛢️" : log.type === "repair" ? "🔧" : log.type === "tire" ? "🔘" : "📋"}</span>
                      <span className="flex-1" style={{ color: "var(--color-text-secondary)" }}>{log.notes || log.type}</span>
                      <span className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>{log.date}</span>
                      <span className="font-semibold" style={{ color: "var(--color-text-primary)" }}>{formatDZD(log.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {vehiclesList.length === 0 && (
        <div className="text-center py-12" style={{ color: "var(--color-text-tertiary)" }}>
          <Car size={32} className="mx-auto mb-2 opacity-40" />
          <p className="text-sm">Aucun véhicule ajouté</p>
        </div>
      )}

      {/* Add vehicle modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg" style={{ color: "var(--color-text-primary)" }}>Nouveau véhicule</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} style={{ color: "var(--color-text-secondary)" }} /></button>
            </div>
            <div className="space-y-3">
              <input type="text" placeholder="Nom (ex: Clio, Symbol...)" className="input-field" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input type="text" placeholder="Immatriculation" className="input-field" value={form.plate}
                onChange={(e) => setForm({ ...form, plate: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Kilométrage" className="input-field" value={form.mileage || ""}
                  onChange={(e) => setForm({ ...form, mileage: Number(e.target.value) })} />
                <input type="number" placeholder="Budget carburant (DA)" className="input-field" value={form.fuelBudget || ""}
                  onChange={(e) => setForm({ ...form, fuelBudget: Number(e.target.value) })} />
              </div>
              <input type="text" placeholder="Compagnie d'assurance" className="input-field" value={form.insuranceCompany}
                onChange={(e) => setForm({ ...form, insuranceCompany: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Montant assurance" className="input-field" value={form.insuranceAmount || ""}
                  onChange={(e) => setForm({ ...form, insuranceAmount: Number(e.target.value) })} />
                <input type="date" placeholder="Expiration assurance" className="input-field" value={form.insuranceExpiry}
                  onChange={(e) => setForm({ ...form, insuranceExpiry: e.target.value })} />
              </div>
              <button onClick={handleAdd} className="btn-primary w-full justify-center">
                <Plus size={16} /> Ajouter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add log modal */}
      {showLog && (
        <div className="modal-overlay" onClick={() => setShowLog(null)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg" style={{ color: "var(--color-text-primary)" }}>Nouvelle entrée</h3>
              <button onClick={() => setShowLog(null)}><X size={20} style={{ color: "var(--color-text-secondary)" }} /></button>
            </div>
            <div className="space-y-3">
              <select className="input-field" value={logForm.type}
                onChange={(e) => setLogForm({ ...logForm, type: e.target.value })}>
                <option value="fuel">⛽ Carburant</option>
                <option value="oil_change">🛢️ Vidange</option>
                <option value="repair">🔧 Réparation</option>
                <option value="tire">🔘 Pneus</option>
                <option value="inspection">📋 Contrôle technique</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Montant (DA)" className="input-field" value={logForm.amount || ""}
                  onChange={(e) => setLogForm({ ...logForm, amount: Number(e.target.value) })} />
                <input type="number" placeholder="Kilométrage" className="input-field" value={logForm.mileage || ""}
                  onChange={(e) => setLogForm({ ...logForm, mileage: Number(e.target.value) })} />
              </div>
              <input type="date" className="input-field" value={logForm.date}
                onChange={(e) => setLogForm({ ...logForm, date: e.target.value })} />
              <input type="text" placeholder="Notes" className="input-field" value={logForm.notes}
                onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })} />
              <button onClick={addLog} className="btn-primary w-full justify-center">
                <Plus size={16} /> Ajouter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
