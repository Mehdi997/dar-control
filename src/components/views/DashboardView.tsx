"use client";
import { ViewProps } from "./types";
import { formatDZD, getMonthlyEquivalent, getCurrentMonth } from "@/lib/utils";
import {
  TrendingUp, TrendingDown, Wallet, Receipt, ShoppingCart, CreditCard,
  Car, PiggyBank, ChevronRight, AlertCircle, CheckCircle2, Clock, ArrowUpRight
} from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#5c7cfa", "#845ef7", "#2dd4a8", "#fbbf24", "#f87171", "#38bdf8", "#fb923c", "#a78bfa"];

export default function DashboardView(props: ViewProps) {
  const {
    totalMonthlyIncome, totalSpent, remaining, totalMonthlyBills,
    totalMonthlyExpenses, totalMonthlySubs, billsList, expensesList,
    subsList, savingsList, vehiclesList, groceriesList, membersList,
    household, setView, budgetsList
  } = props;

  const unpaidBills = billsList.filter((b: any) => b.status !== "paid");
  const month = getCurrentMonth();
  const monthExpenses = expensesList.filter((e: any) => e.date.startsWith(month));

  // Category breakdown for pie
  const categoryMap: Record<string, number> = {};
  monthExpenses.forEach((e: any) => {
    categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount;
  });
  billsList.forEach((b: any) => {
    const monthly = getMonthlyEquivalent(b.amount, b.frequency);
    categoryMap[b.category] = (categoryMap[b.category] || 0) + monthly;
  });
  const pieData = Object.entries(categoryMap).map(([name, value]) => ({ name, value: Math.round(value) })).sort((a, b) => b.value - a.value).slice(0, 8);

  // Fake trend data for sparkline (last 7 days spend)
  const trendData = Array.from({ length: 7 }, (_, i) => ({
    day: i + 1,
    value: Math.round(totalSpent / 30 * (0.7 + Math.random() * 0.6)),
  }));

  const savingsTotal = savingsList.reduce((s: number, g: any) => s + g.currentAmount, 0);
  const savingsTarget = savingsList.reduce((s: number, g: any) => s + g.targetAmount, 0);

  const weeklyGrocery = household.weeklyGroceryBudget || 0;
  const weekGroceries = groceriesList.filter((g: any) => g.purchased);
  const grocerySpent = weekGroceries.reduce((s: number, g: any) => s + (g.amount || 0), 0);

  return (
    <div className="space-y-6 pb-24 lg:pb-6 animate-fade-in">
      {/* Hero cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {[
          {
            label: "Revenus",
            value: formatDZD(totalMonthlyIncome),
            icon: Wallet,
            color: "#5c7cfa",
            bg: "rgba(92,124,250,0.1)",
          },
          {
            label: "Dépensé",
            value: formatDZD(totalSpent),
            icon: TrendingDown,
            color: "#f87171",
            bg: "rgba(248,113,113,0.1)",
          },
          {
            label: "Restant",
            value: formatDZD(remaining),
            icon: TrendingUp,
            color: remaining >= 0 ? "#2dd4a8" : "#f87171",
            bg: remaining >= 0 ? "rgba(45,212,168,0.1)" : "rgba(248,113,113,0.1)",
          },
          {
            label: "Épargne",
            value: formatDZD(savingsTotal),
            icon: PiggyBank,
            color: "#845ef7",
            bg: "rgba(132,94,247,0.1)",
          },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="stat-card" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: card.bg }}>
                  <Icon size={18} style={{ color: card.color }} />
                </div>
                <ArrowUpRight size={14} style={{ color: "var(--color-text-tertiary)" }} />
              </div>
              <div className="text-xs font-medium mb-1" style={{ color: "var(--color-text-tertiary)" }}>{card.label}</div>
              <div className="text-lg lg:text-xl font-bold" style={{ color: "var(--color-text-primary)" }}>{card.value}</div>
            </div>
          );
        })}
      </div>

      {/* Budget progress */}
      <div className="card-surface p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold" style={{ color: "var(--color-text-primary)" }}>Progression du budget</h3>
          <span className="text-xs font-medium px-2 py-1 rounded-lg" style={{ background: "var(--color-surface-tertiary)", color: "var(--color-text-secondary)" }}>
            {Math.round((totalSpent / Math.max(1, totalMonthlyIncome)) * 100)}% utilisé
          </span>
        </div>
        <div className="progress-bar h-3 rounded-lg">
          <div className="progress-bar-fill rounded-lg" style={{
            width: `${Math.min(100, (totalSpent / Math.max(1, totalMonthlyIncome)) * 100)}%`,
            background: totalSpent / totalMonthlyIncome > 0.9 ? "linear-gradient(90deg, #f87171, #ef4444)" :
              totalSpent / totalMonthlyIncome > 0.7 ? "linear-gradient(90deg, #fbbf24, #f59e0b)" :
                "linear-gradient(90deg, #2dd4a8, #10b981)",
          }} />
        </div>
        <div className="flex justify-between mt-2 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
          <span>{formatDZD(totalSpent)} dépensé</span>
          <span>{formatDZD(totalMonthlyIncome)} total</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Trend chart */}
        <div className="card-surface p-5">
          <h3 className="font-semibold mb-4" style={{ color: "var(--color-text-primary)" }}>Tendance des dépenses</h3>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5c7cfa" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#5c7cfa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Tooltip contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-border-light)", borderRadius: 12, fontSize: 12 }}
                  formatter={(val: any) => [formatDZD(Number(val)), "Dépenses"]} />
                <Area type="monotone" dataKey="value" stroke="#5c7cfa" strokeWidth={2} fill="url(#colorVal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie chart */}
        <div className="card-surface p-5">
          <h3 className="font-semibold mb-4" style={{ color: "var(--color-text-primary)" }}>Répartition</h3>
          {pieData.length > 0 ? (
            <div className="flex items-center gap-4">
              <div className="w-32 h-32 flex-shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={30} outerRadius={55} paddingAngle={3} dataKey="value">
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-1.5">
                {pieData.slice(0, 5).map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="flex-1 truncate" style={{ color: "var(--color-text-secondary)" }}>{item.name}</span>
                    <span className="font-semibold" style={{ color: "var(--color-text-primary)" }}>{formatDZD(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-32 flex items-center justify-center text-sm" style={{ color: "var(--color-text-tertiary)" }}>
              Aucune donnée encore
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Upcoming bills */}
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold" style={{ color: "var(--color-text-primary)" }}>Factures à payer</h3>
            <button onClick={() => setView("bills")} className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--color-brand-500)" }}>
              Voir tout <ChevronRight size={14} />
            </button>
          </div>
          {unpaidBills.length > 0 ? (
            <div className="space-y-2">
              {unpaidBills.slice(0, 4).map((b: any) => (
                <div key={b.id} className="flex items-center gap-3 p-2.5 rounded-xl" style={{ background: "var(--color-surface-secondary)" }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{
                    background: b.status === "overdue" ? "rgba(248,113,113,0.15)" : "rgba(251,191,36,0.15)"
                  }}>
                    {b.status === "overdue" ? <AlertCircle size={16} style={{ color: "#f87171" }} /> : <Clock size={16} style={{ color: "#fbbf24" }} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate" style={{ color: "var(--color-text-primary)" }}>{b.name}</div>
                    <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>{b.category}</div>
                  </div>
                  <span className="text-sm font-bold" style={{ color: "var(--color-text-primary)" }}>{formatDZD(b.amount)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 rounded-xl" style={{ background: "rgba(45,212,168,0.08)" }}>
              <CheckCircle2 size={16} style={{ color: "#2dd4a8" }} />
              <span className="text-sm" style={{ color: "#2dd4a8" }}>Toutes les factures sont payées !</span>
            </div>
          )}
        </div>

        {/* Courses */}
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold" style={{ color: "var(--color-text-primary)" }}>Courses</h3>
            <button onClick={() => setView("groceries")} className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--color-brand-500)" }}>
              Liste <ChevronRight size={14} />
            </button>
          </div>
          <div className="text-center py-4">
            <div className="text-2xl font-bold mb-1" style={{ color: "var(--color-text-primary)" }}>
              {formatDZD(Math.max(0, weeklyGrocery - grocerySpent))}
            </div>
            <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>restant cette semaine</div>
            <div className="progress-bar mt-3">
              <div className="progress-bar-fill" style={{
                width: `${Math.min(100, (grocerySpent / Math.max(1, weeklyGrocery)) * 100)}%`,
                background: "linear-gradient(90deg, #2dd4a8, #10b981)",
              }} />
            </div>
            <div className="flex justify-between mt-1 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
              <span>{formatDZD(grocerySpent)}</span>
              <span>{formatDZD(weeklyGrocery)}</span>
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div className="card-surface p-5">
          <h3 className="font-semibold mb-4" style={{ color: "var(--color-text-primary)" }}>En un coup d&apos;œil</h3>
          <div className="space-y-3">
            {[
              { label: "Famille", value: `${membersList.length} membres`, icon: "👥" },
              { label: "Abonnements", value: `${subsList.filter((s: any) => s.active).length} actifs`, icon: "🔄" },
              { label: "Véhicules", value: `${vehiclesList.length}`, icon: "🚗" },
              { label: "Objectifs épargne", value: `${savingsList.length}`, icon: "🎯" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-lg">{item.icon}</span>
                <span className="flex-1 text-sm" style={{ color: "var(--color-text-secondary)" }}>{item.label}</span>
                <span className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quarterly bill breakdown */}
      {billsList.filter((b: any) => b.frequency !== "monthly").length > 0 && (
        <div className="card-surface p-5">
          <h3 className="font-semibold mb-3" style={{ color: "var(--color-text-primary)" }}>💡 Provision mensuelle recommandée</h3>
          <p className="text-xs mb-4" style={{ color: "var(--color-text-tertiary)" }}>
            Mettez de côté ces montants chaque mois pour vos factures non mensuelles.
          </p>
          <div className="space-y-2">
            {billsList.filter((b: any) => b.frequency !== "monthly").map((b: any) => {
              const monthly = getMonthlyEquivalent(b.amount, b.frequency);
              return (
                <div key={b.id} className="flex items-center gap-3 p-2.5 rounded-xl" style={{ background: "var(--color-surface-secondary)" }}>
                  <div className="w-2 h-2 rounded-full bg-brand-500" />
                  <span className="flex-1 text-sm" style={{ color: "var(--color-text-primary)" }}>{b.name}</span>
                  <span className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>{formatDZD(b.amount)} / {b.frequency === "quarterly" ? "trim." : b.frequency === "annual" ? "an" : b.frequency}</span>
                  <span className="text-sm font-bold" style={{ color: "var(--color-brand-500)" }}>→ {formatDZD(Math.round(monthly))}/mois</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Savings goals */}
      {savingsList.length > 0 && (
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold" style={{ color: "var(--color-text-primary)" }}>Objectifs d&apos;épargne</h3>
            <button onClick={() => setView("savings")} className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--color-brand-500)" }}>
              Voir tout <ChevronRight size={14} />
            </button>
          </div>
          <div className="space-y-3">
            {savingsList.slice(0, 3).map((goal: any) => {
              const pct = Math.round((goal.currentAmount / Math.max(1, goal.targetAmount)) * 100);
              return (
                <div key={goal.id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium" style={{ color: "var(--color-text-primary)" }}>{goal.name}</span>
                    <span className="text-xs font-semibold" style={{ color: "var(--color-brand-500)" }}>{pct}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-bar-fill" style={{
                      width: `${pct}%`,
                      background: "linear-gradient(90deg, #5c7cfa, #845ef7)",
                    }} />
                  </div>
                  <div className="flex justify-between mt-1 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                    <span>{formatDZD(goal.currentAmount)}</span>
                    <span>{formatDZD(goal.targetAmount)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
