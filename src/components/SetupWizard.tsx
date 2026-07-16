"use client";
import { useState } from "react";
import { Home, Users, Wallet, Car, ShoppingCart, ArrowRight, ArrowLeft, Check, Sun, Moon, Sparkles } from "lucide-react";

interface MemberInput {
  name: string;
  role: string;
  incomes: { label: string; amount: number; frequency: string }[];
}

interface Props {
  onComplete: (h: any) => void;
  darkMode: boolean;
  toggleDark: () => void;
}

export default function SetupWizard({ onComplete, darkMode, toggleDark }: Props) {
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [membersList, setMembersList] = useState<MemberInput[]>([
    { name: "", role: "adult", incomes: [{ label: "Salaire", amount: 0, frequency: "monthly" }] },
    { name: "", role: "adult", incomes: [{ label: "Salaire", amount: 0, frequency: "monthly" }] },
  ]);
  const [vehicleCount, setVehicleCount] = useState(1);
  const [weeklyGrocery, setWeeklyGrocery] = useState(12000);
  const [leisureBudget, setLeisureBudget] = useState(5000);
  const [healthBudget, setHealthBudget] = useState(5000);
  const [clothingBudget, setClothingBudget] = useState(5000);
  const [childrenBudget, setChildrenBudget] = useState(5000);
  const [homeBudget, setHomeBudget] = useState(10000);
  const [transportBudget, setTransportBudget] = useState(8000);

  const totalMembers = adults + children;

  const syncMembers = (a: number, c: number) => {
    const total = a + c;
    const current = [...membersList];
    while (current.length < total) {
      const isChild = current.length >= a;
      current.push({
        name: "",
        role: isChild ? "child" : "adult",
        incomes: isChild ? [] : [{ label: "Salaire", amount: 0, frequency: "monthly" }],
      });
    }
    while (current.length > total) current.pop();
    // update roles
    for (let i = 0; i < total; i++) {
      current[i].role = i < a ? "adult" : "child";
      if (i >= a && current[i].incomes.length > 0) {
        current[i].incomes = [];
      }
    }
    setMembersList(current);
  };

  const steps = [
    { icon: Home, label: "Bienvenue" },
    { icon: Users, label: "Famille" },
    { icon: Wallet, label: "Revenus" },
    { icon: ShoppingCart, label: "Budgets" },
    { icon: Car, label: "Véhicules" },
    { icon: Check, label: "Terminé" },
  ];

  const canNext = () => {
    if (step === 1) return membersList.every((m) => m.name.trim().length > 0);
    return true;
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/household", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Ma Maison",
          currency: "DZD",
          weeklyGroceryBudget: weeklyGrocery,
          leisureBudget,
          healthBudget,
          clothingBudget,
          childrenBudget,
          homeBudget,
          transportBudget,
          membersList,
          vehicleCount,
        }),
      });
      const data = await res.json();
      onComplete(data);
    } catch (e) {
      console.error(e);
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--color-surface)" }}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg">
            <span className="text-white text-sm font-bold">D</span>
          </div>
          <span className="font-semibold text-lg" style={{ color: "var(--color-text-primary)" }}>Dar Control</span>
        </div>
        <button onClick={toggleDark} className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "var(--color-surface-tertiary)" }}>
          {darkMode ? <Sun size={16} style={{ color: "var(--color-text-secondary)" }} /> : <Moon size={16} style={{ color: "var(--color-text-secondary)" }} />}
        </button>
      </div>

      {/* Progress */}
      <div className="px-6 pb-4">
        <div className="flex gap-2">
          {steps.map((s, i) => (
            <div key={i} className="flex-1 h-1.5 rounded-full transition-all duration-500" style={{
              background: i <= step ? "linear-gradient(90deg, #5c7cfa, #845ef7)" : "var(--color-surface-tertiary)"
            }} />
          ))}
        </div>
        <div className="flex items-center gap-2 mt-3">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <button key={i} onClick={() => i <= step && setStep(i)}
                className="flex items-center gap-1.5 text-xs font-medium transition-all px-2 py-1 rounded-lg"
                style={{
                  color: i === step ? "var(--color-brand-600)" : "var(--color-text-tertiary)",
                  background: i === step ? "var(--color-brand-50)" : "transparent",
                }}>
                <Icon size={14} />
                <span className="hidden sm:inline">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 pb-6 overflow-y-auto">
        <div className="max-w-xl mx-auto animate-fade-in" key={step}>
          {step === 0 && (
            <div className="text-center py-12">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center mx-auto mb-6 shadow-xl">
                <Sparkles className="text-white" size={32} />
              </div>
              <h1 className="text-3xl font-bold mb-3" style={{ color: "var(--color-text-primary)" }}>
                Bienvenue dans <span className="gradient-text">Dar Control</span>
              </h1>
              <p className="text-base mb-8" style={{ color: "var(--color-text-secondary)" }}>
                Votre centre de contrôle familial intelligent. Configurons votre foyer en quelques étapes simples.
              </p>
              <div className="grid grid-cols-2 gap-3 text-left max-w-sm mx-auto">
                {["Budget", "Factures", "Courses", "Véhicules", "Abonnements", "Économies"].map((f) => (
                  <div key={f} className="flex items-center gap-2 p-3 rounded-xl" style={{ background: "var(--color-surface-secondary)", border: "1px solid var(--color-border-light)" }}>
                    <div className="w-2 h-2 rounded-full bg-brand-500" />
                    <span className="text-sm font-medium" style={{ color: "var(--color-text-primary)" }}>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--color-text-primary)" }}>Votre famille</h2>
              <p className="mb-6" style={{ color: "var(--color-text-secondary)" }}>Combien de personnes vivent dans votre foyer ?</p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-sm font-medium mb-2 block" style={{ color: "var(--color-text-secondary)" }}>Adultes</label>
                  <div className="flex items-center gap-3">
                    <button onClick={() => { const v = Math.max(1, adults - 1); setAdults(v); syncMembers(v, children); }}
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold" style={{ background: "var(--color-surface-tertiary)", color: "var(--color-text-primary)" }}>−</button>
                    <span className="text-2xl font-bold w-8 text-center" style={{ color: "var(--color-text-primary)" }}>{adults}</span>
                    <button onClick={() => { const v = adults + 1; setAdults(v); syncMembers(v, children); }}
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold" style={{ background: "var(--color-surface-tertiary)", color: "var(--color-text-primary)" }}>+</button>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block" style={{ color: "var(--color-text-secondary)" }}>Enfants</label>
                  <div className="flex items-center gap-3">
                    <button onClick={() => { const v = Math.max(0, children - 1); setChildren(v); syncMembers(adults, v); }}
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold" style={{ background: "var(--color-surface-tertiary)", color: "var(--color-text-primary)" }}>−</button>
                    <span className="text-2xl font-bold w-8 text-center" style={{ color: "var(--color-text-primary)" }}>{children}</span>
                    <button onClick={() => { const v = children + 1; setChildren(v); syncMembers(adults, v); }}
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold" style={{ background: "var(--color-surface-tertiary)", color: "var(--color-text-primary)" }}>+</button>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {membersList.map((m, i) => (
                  <div key={i} className="p-4 rounded-xl" style={{ background: "var(--color-surface-secondary)", border: "1px solid var(--color-border-light)" }}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                        style={{ background: m.role === "adult" ? "linear-gradient(135deg, #5c7cfa, #4263eb)" : "linear-gradient(135deg, #fbbf24, #f59e0b)" }}>
                        {m.role === "adult" ? "👤" : "👶"}
                      </div>
                      <div className="flex-1">
                        <input
                          type="text" placeholder={m.role === "adult" ? `Adulte ${i + 1}` : `Enfant ${i + 1 - adults}`}
                          value={m.name} className="input-field"
                          onChange={(e) => {
                            const c = [...membersList]; c[i].name = e.target.value; setMembersList(c);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--color-text-primary)" }}>Revenus</h2>
              <p className="mb-6" style={{ color: "var(--color-text-secondary)" }}>Indiquez les revenus de chaque membre adulte.</p>
              <div className="space-y-4">
                {membersList.filter((m) => m.role === "adult").map((m, idx) => {
                  const realIdx = membersList.indexOf(m);
                  return (
                    <div key={realIdx} className="p-4 rounded-xl" style={{ background: "var(--color-surface-secondary)", border: "1px solid var(--color-border-light)" }}>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-xs font-bold">
                          {m.name ? m.name[0].toUpperCase() : "?"}
                        </div>
                        <span className="font-semibold" style={{ color: "var(--color-text-primary)" }}>{m.name || `Adulte ${idx + 1}`}</span>
                      </div>
                      {m.incomes.map((inc, ii) => (
                        <div key={ii} className="grid grid-cols-3 gap-2 mb-2">
                          <input type="text" placeholder="Label" value={inc.label} className="input-field"
                            onChange={(e) => { const c = [...membersList]; c[realIdx].incomes[ii].label = e.target.value; setMembersList(c); }} />
                          <input type="number" placeholder="Montant" value={inc.amount || ""} className="input-field"
                            onChange={(e) => { const c = [...membersList]; c[realIdx].incomes[ii].amount = Number(e.target.value); setMembersList(c); }} />
                          <select value={inc.frequency} className="input-field"
                            onChange={(e) => { const c = [...membersList]; c[realIdx].incomes[ii].frequency = e.target.value; setMembersList(c); }}>
                            <option value="monthly">Mensuel</option>
                            <option value="weekly">Hebdo</option>
                            <option value="biweekly">Bimensuel</option>
                            <option value="annual">Annuel</option>
                          </select>
                        </div>
                      ))}
                      <button onClick={() => {
                        const c = [...membersList];
                        c[realIdx].incomes.push({ label: "", amount: 0, frequency: "monthly" });
                        setMembersList(c);
                      }} className="text-sm font-medium mt-1" style={{ color: "var(--color-brand-500)" }}>
                        + Ajouter un revenu
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--color-text-primary)" }}>Budgets</h2>
              <p className="mb-6" style={{ color: "var(--color-text-secondary)" }}>Définissez vos budgets mensuels par catégorie (en DZD).</p>
              <div className="space-y-3">
                {[
                  { label: "🛒 Courses (hebdo)", value: weeklyGrocery, set: setWeeklyGrocery },
                  { label: "🎮 Loisirs", value: leisureBudget, set: setLeisureBudget },
                  { label: "🏥 Santé", value: healthBudget, set: setHealthBudget },
                  { label: "👔 Vêtements", value: clothingBudget, set: setClothingBudget },
                  { label: "👶 Enfants", value: childrenBudget, set: setChildrenBudget },
                  { label: "🏠 Maison", value: homeBudget, set: setHomeBudget },
                  { label: "🚗 Transport", value: transportBudget, set: setTransportBudget },
                ].map((b) => (
                  <div key={b.label} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "var(--color-surface-secondary)", border: "1px solid var(--color-border-light)" }}>
                    <span className="flex-1 text-sm font-medium" style={{ color: "var(--color-text-primary)" }}>{b.label}</span>
                    <input type="number" value={b.value || ""} className="input-field w-32 text-right"
                      onChange={(e) => b.set(Number(e.target.value))} />
                    <span className="text-xs font-medium" style={{ color: "var(--color-text-tertiary)" }}>DA</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--color-text-primary)" }}>Véhicules</h2>
              <p className="mb-6" style={{ color: "var(--color-text-secondary)" }}>Combien de véhicules possédez-vous ?</p>
              <div className="flex items-center gap-4">
                <button onClick={() => setVehicleCount(Math.max(0, vehicleCount - 1))}
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold" style={{ background: "var(--color-surface-tertiary)", color: "var(--color-text-primary)" }}>−</button>
                <span className="text-4xl font-bold" style={{ color: "var(--color-text-primary)" }}>{vehicleCount}</span>
                <button onClick={() => setVehicleCount(vehicleCount + 1)}
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold" style={{ background: "var(--color-surface-tertiary)", color: "var(--color-text-primary)" }}>+</button>
              </div>
              <p className="mt-4 text-sm" style={{ color: "var(--color-text-tertiary)" }}>
                Vous pourrez ajouter les détails de chaque véhicule plus tard.
              </p>
            </div>
          )}

          {step === 5 && (
            <div className="text-center py-12">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center mx-auto mb-6 shadow-xl">
                <Check className="text-white" size={32} />
              </div>
              <h2 className="text-2xl font-bold mb-3" style={{ color: "var(--color-text-primary)" }}>Tout est prêt !</h2>
              <p className="mb-8" style={{ color: "var(--color-text-secondary)" }}>
                Votre foyer est configuré. Vous pouvez maintenant commencer à gérer votre maison.
              </p>
              <button onClick={handleFinish} disabled={saving} className="btn-primary text-base px-8 py-3">
                {saving ? "Configuration..." : "Lancer Dar Control"} <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      {step < 5 && (
        <div className="px-6 py-4 flex gap-3" style={{ borderTop: "1px solid var(--color-border-light)" }}>
          {step > 0 && (
            <button onClick={() => setStep(step - 1)} className="btn-secondary flex-1">
              <ArrowLeft size={16} /> Précédent
            </button>
          )}
          <button onClick={() => setStep(step + 1)} disabled={!canNext()} className="btn-primary flex-1 justify-center"
            style={{ opacity: canNext() ? 1 : 0.5 }}>
            Suivant <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
