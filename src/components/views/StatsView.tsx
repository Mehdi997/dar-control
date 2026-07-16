"use client";
import { ViewProps } from "./types";
import { formatDZD, getMonthlyEquivalent, getCurrentMonth } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from "recharts";

const COLORS = ["#5c7cfa", "#845ef7", "#2dd4a8", "#fbbf24", "#f87171", "#38bdf8", "#fb923c", "#a78bfa"];

export default function StatsView(props: ViewProps) {
  const { expensesList, billsList, incomesList, totalMonthlyIncome, totalSpent, remaining, subsList } = props;

  const month = getCurrentMonth();
  const monthExpenses = expensesList.filter((e: any) => e.date.startsWith(month));

  // Category breakdown
  const categoryMap: Record<string, number> = {};
  monthExpenses.forEach((e: any) => {
    categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount;
  });
  billsList.forEach((b: any) => {
    const monthly = getMonthlyEquivalent(b.amount, b.frequency);
    categoryMap[b.category] = (categoryMap[b.category] || 0) + monthly;
  });
  const pieData = Object.entries(categoryMap)
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value);

  // Monthly trend (simulate 6 months)
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("fr-FR", { month: "short" });
    const spent = expensesList
      .filter((e: any) => e.date.startsWith(key))
      .reduce((s: number, e: any) => s + e.amount, 0);
    const billsTotal = i === 0 ? billsList.reduce((s: number, b: any) => s + getMonthlyEquivalent(b.amount, b.frequency), 0) : 0;
    months.push({ name: label, dépenses: Math.round(spent + billsTotal) });
  }

  const totalSubs = subsList.filter((s: any) => s.active).reduce((sum: number, s: any) => sum + s.amount, 0);

  // Income vs expenses bar chart
  const comparison = [
    { name: "Revenus", montant: Math.round(totalMonthlyIncome) },
    { name: "Factures", montant: Math.round(billsList.reduce((s: number, b: any) => s + getMonthlyEquivalent(b.amount, b.frequency), 0)) },
    { name: "Dépenses", montant: Math.round(monthExpenses.reduce((s: number, e: any) => s + e.amount, 0)) },
    { name: "Abonnements", montant: Math.round(totalSubs) },
  ];

  return (
    <div className="space-y-6 pb-24 lg:pb-6 animate-fade-in">
      {/* Overview cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="stat-card text-center">
          <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Revenus</div>
          <div className="text-lg font-bold mt-1" style={{ color: "#2dd4a8" }}>{formatDZD(totalMonthlyIncome)}</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Dépenses</div>
          <div className="text-lg font-bold mt-1" style={{ color: "#f87171" }}>{formatDZD(totalSpent)}</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Restant</div>
          <div className="text-lg font-bold mt-1" style={{ color: remaining >= 0 ? "#2dd4a8" : "#f87171" }}>{formatDZD(remaining)}</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Taux d&apos;épargne</div>
          <div className="text-lg font-bold mt-1" style={{ color: "var(--color-brand-500)" }}>
            {totalMonthlyIncome > 0 ? Math.round((remaining / totalMonthlyIncome) * 100) : 0}%
          </div>
        </div>
      </div>

      {/* Comparison chart */}
      <div className="card-surface p-5">
        <h3 className="font-semibold mb-4" style={{ color: "var(--color-text-primary)" }}>Comparaison revenus / dépenses</h3>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparison}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--color-text-tertiary)" }} />
              <YAxis tick={{ fontSize: 11, fill: "var(--color-text-tertiary)" }} />
              <Tooltip contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-border-light)", borderRadius: 12, fontSize: 12 }}
                formatter={(val: any) => [formatDZD(Number(val)), ""]} />
              <Bar dataKey="montant" radius={[8, 8, 0, 0]}>
                {comparison.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Monthly trend */}
        <div className="card-surface p-5">
          <h3 className="font-semibold mb-4" style={{ color: "var(--color-text-primary)" }}>Évolution mensuelle</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={months}>
                <defs>
                  <linearGradient id="gradArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5c7cfa" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#5c7cfa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--color-text-tertiary)" }} />
                <Tooltip contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-border-light)", borderRadius: 12, fontSize: 12 }}
                  formatter={(val: any) => [formatDZD(Number(val)), "Dépenses"]} />
                <Area type="monotone" dataKey="dépenses" stroke="#5c7cfa" strokeWidth={2} fill="url(#gradArea)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category pie */}
        <div className="card-surface p-5">
          <h3 className="font-semibold mb-4" style={{ color: "var(--color-text-primary)" }}>Répartition par catégorie</h3>
          {pieData.length > 0 ? (
            <div>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value">
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-border-light)", borderRadius: 12, fontSize: 12 }}
                      formatter={(val: any) => [formatDZD(Number(val)), ""]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {pieData.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="truncate" style={{ color: "var(--color-text-secondary)" }}>{item.name}</span>
                    <span className="font-semibold ml-auto" style={{ color: "var(--color-text-primary)" }}>{formatDZD(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-sm" style={{ color: "var(--color-text-tertiary)" }}>
              Ajoutez des dépenses pour voir les statistiques
            </div>
          )}
        </div>
      </div>

      {/* Top expenses */}
      {monthExpenses.length > 0 && (
        <div className="card-surface p-5">
          <h3 className="font-semibold mb-4" style={{ color: "var(--color-text-primary)" }}>Top dépenses ce mois</h3>
          <div className="space-y-2">
            {monthExpenses.sort((a: any, b: any) => b.amount - a.amount).slice(0, 8).map((e: any, i: number) => (
              <div key={e.id} className="flex items-center gap-3 p-2.5 rounded-xl" style={{ background: "var(--color-surface-secondary)" }}>
                <span className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold"
                  style={{ background: "var(--color-surface-tertiary)", color: "var(--color-text-tertiary)" }}>{i + 1}</span>
                <span className="flex-1 text-sm" style={{ color: "var(--color-text-primary)" }}>{e.label}</span>
                <span className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>{e.category}</span>
                <span className="font-bold text-sm" style={{ color: "var(--color-text-primary)" }}>{formatDZD(e.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
