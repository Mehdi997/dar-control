"use client";
import { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard, Receipt, ShoppingCart, CreditCard, Car, Users, PiggyBank,
  BarChart3, Bell, Search, Sun, Moon, Menu, X, Plus, Wallet, Settings,
  TrendingUp, ChevronRight, AlertCircle, CheckCircle2, Clock, Target, Fuel
} from "lucide-react";
import { formatDZD, getMonthlyEquivalent, getCurrentMonth, getCurrentWeek, frequencyLabel, statusLabel, billCategories, groceryCategories, budgetCategories, subscriptionSuggestions } from "@/lib/utils";
import DashboardView from "./views/DashboardView";
import BillsView from "./views/BillsView";
import GroceriesView from "./views/GroceriesView";
import SubscriptionsView from "./views/SubscriptionsView";
import VehiclesView from "./views/VehiclesView";
import MembersView from "./views/MembersView";
import BudgetsView from "./views/BudgetsView";
import SavingsView from "./views/SavingsView";
import StatsView from "./views/StatsView";
import IncomesView from "./views/IncomesView";

type ViewName = "dashboard" | "bills" | "groceries" | "subscriptions" | "vehicles" | "members" | "budgets" | "savings" | "stats" | "incomes";

interface Props {
  household: any;
  darkMode: boolean;
  toggleDark: () => void;
  onHouseholdUpdate: (h: any) => void;
}

export default function AppShell({ household, darkMode, toggleDark, onHouseholdUpdate }: Props) {
  const [view, setView] = useState<ViewName>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Data states
  const [membersList, setMembersList] = useState<any[]>([]);
  const [incomesList, setIncomesList] = useState<any[]>([]);
  const [billsList, setBillsList] = useState<any[]>([]);
  const [expensesList, setExpensesList] = useState<any[]>([]);
  const [subsList, setSubsList] = useState<any[]>([]);
  const [vehiclesList, setVehiclesList] = useState<any[]>([]);
  const [groceriesList, setGroceriesList] = useState<any[]>([]);
  const [budgetsList, setBudgetsList] = useState<any[]>([]);
  const [savingsList, setSavingsList] = useState<any[]>([]);
  const [notifsList, setNotifsList] = useState<any[]>([]);

  const hid = household.id;

  const fetchAll = useCallback(async () => {
    const month = getCurrentMonth();
    const [m, i, b, e, s, v, g, bu, sa, n] = await Promise.all([
      fetch(`/api/members?householdId=${hid}`).then(r => r.json()),
      fetch(`/api/incomes?householdId=${hid}`).then(r => r.json()),
      fetch(`/api/bills?householdId=${hid}`).then(r => r.json()),
      fetch(`/api/expenses?householdId=${hid}`).then(r => r.json()),
      fetch(`/api/subscriptions?householdId=${hid}`).then(r => r.json()),
      fetch(`/api/vehicles?householdId=${hid}`).then(r => r.json()),
      fetch(`/api/groceries?householdId=${hid}`).then(r => r.json()),
      fetch(`/api/budgets?householdId=${hid}&month=${month}`).then(r => r.json()),
      fetch(`/api/savings?householdId=${hid}`).then(r => r.json()),
      fetch(`/api/notifications?householdId=${hid}`).then(r => r.json()),
    ]);
    setMembersList(m); setIncomesList(i); setBillsList(b); setExpensesList(e);
    setSubsList(s); setVehiclesList(v); setGroceriesList(g); setBudgetsList(bu);
    setSavingsList(sa); setNotifsList(n);
  }, [hid]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const navItems: { key: ViewName; icon: any; label: string }[] = [
    { key: "dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
    { key: "incomes", icon: Wallet, label: "Revenus" },
    { key: "bills", icon: Receipt, label: "Factures" },
    { key: "groceries", icon: ShoppingCart, label: "Courses" },
    { key: "subscriptions", icon: CreditCard, label: "Abonnements" },
    { key: "vehicles", icon: Car, label: "Véhicules" },
    { key: "members", icon: Users, label: "Famille" },
    { key: "budgets", icon: Target, label: "Budgets" },
    { key: "savings", icon: PiggyBank, label: "Épargne" },
    { key: "stats", icon: BarChart3, label: "Statistiques" },
  ];

  const totalMonthlyIncome = incomesList.reduce((sum: number, inc: any) =>
    sum + getMonthlyEquivalent(inc.amount, inc.frequency), 0);

  const totalMonthlyBills = billsList.reduce((sum: number, b: any) =>
    sum + getMonthlyEquivalent(b.amount, b.frequency), 0);

  const totalMonthlyExpenses = expensesList
    .filter((e: any) => e.date.startsWith(getCurrentMonth()))
    .reduce((sum: number, e: any) => sum + e.amount, 0);

  const totalMonthlySubs = subsList
    .filter((s: any) => s.active)
    .reduce((sum: number, s: any) => sum + s.amount, 0);

  const totalSpent = totalMonthlyBills + totalMonthlyExpenses + totalMonthlySubs;
  const remaining = totalMonthlyIncome - totalSpent;

  const viewProps = {
    household, hid, membersList, incomesList, billsList, expensesList, subsList,
    vehiclesList, groceriesList, budgetsList, savingsList, notifsList,
    totalMonthlyIncome, totalMonthlyBills, totalMonthlyExpenses, totalMonthlySubs,
    totalSpent, remaining, fetchAll, setView,
  };

  return (
    <div className="flex min-h-screen" style={{ background: darkMode ? "#0d0e17" : "var(--color-surface-secondary)" }}>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 fixed inset-y-0 left-0 z-30"
        style={{ background: "var(--color-surface)", borderRight: "1px solid var(--color-border-light)" }}>
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg">
            <span className="text-white text-sm font-bold">D</span>
          </div>
          <span className="font-bold text-lg" style={{ color: "var(--color-text-primary)" }}>Dar Control</span>
        </div>
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = view === item.key;
            return (
              <button key={item.key} onClick={() => setView(item.key)}
                className={`nav-item w-full ${active ? "active" : ""}`}>
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="px-3 pb-4 space-y-2">
          <div className="p-3 rounded-xl" style={{ background: "var(--color-surface-secondary)" }}>
            <div className="text-xs font-medium mb-1" style={{ color: "var(--color-text-tertiary)" }}>Budget restant</div>
            <div className="text-lg font-bold" style={{ color: remaining >= 0 ? "#2dd4a8" : "#f87171" }}>
              {formatDZD(remaining)}
            </div>
            <div className="progress-bar mt-2">
              <div className="progress-bar-fill" style={{
                width: `${Math.min(100, Math.max(0, (totalSpent / Math.max(1, totalMonthlyIncome)) * 100))}%`,
                background: totalSpent / totalMonthlyIncome > 0.9 ? "#f87171" : totalSpent / totalMonthlyIncome > 0.7 ? "#fbbf24" : "#2dd4a8",
              }} />
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 animate-slide-up"
            style={{ background: "var(--color-surface)" }}>
            <div className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
                  <span className="text-white text-sm font-bold">D</span>
                </div>
                <span className="font-bold text-lg" style={{ color: "var(--color-text-primary)" }}>Dar Control</span>
              </div>
              <button onClick={() => setSidebarOpen(false)}><X size={20} style={{ color: "var(--color-text-secondary)" }} /></button>
            </div>
            <nav className="px-3 py-2 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = view === item.key;
                return (
                  <button key={item.key} onClick={() => { setView(item.key); setSidebarOpen(false); }}
                    className={`nav-item w-full ${active ? "active" : ""}`}>
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 lg:ml-64 min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 backdrop-blur-xl" style={{
          background: darkMode ? "rgba(13,14,23,0.85)" : "rgba(248,249,252,0.85)",
          borderBottom: "1px solid var(--color-border-light)"
        }}>
          <div className="flex items-center gap-3 px-4 lg:px-6 py-3">
            <button className="lg:hidden w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "var(--color-surface-tertiary)" }}
              onClick={() => setSidebarOpen(true)}>
              <Menu size={18} style={{ color: "var(--color-text-primary)" }} />
            </button>

            <h1 className="text-lg font-bold flex-1" style={{ color: "var(--color-text-primary)" }}>
              {navItems.find(n => n.key === view)?.label}
            </h1>

            <button onClick={() => setSearchOpen(!searchOpen)}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "var(--color-surface-tertiary)" }}>
              <Search size={16} style={{ color: "var(--color-text-secondary)" }} />
            </button>

            <button onClick={toggleDark}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "var(--color-surface-tertiary)" }}>
              {darkMode ? <Sun size={16} style={{ color: "var(--color-text-secondary)" }} /> : <Moon size={16} style={{ color: "var(--color-text-secondary)" }} />}
            </button>

            <div className="relative">
              <button className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: "var(--color-surface-tertiary)" }}>
                <Bell size={16} style={{ color: "var(--color-text-secondary)" }} />
              </button>
              {notifsList.filter((n: any) => !n.read).length > 0 && (
                <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
                  {notifsList.filter((n: any) => !n.read).length}
                </div>
              )}
            </div>
          </div>

          {searchOpen && (
            <div className="px-4 lg:px-6 pb-3 animate-fade-in">
              <input type="text" placeholder="Rechercher partout..." className="input-field"
                value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} autoFocus />
            </div>
          )}
        </header>

        <div className="p-4 lg:p-6">
          {view === "dashboard" && <DashboardView {...viewProps} />}
          {view === "bills" && <BillsView {...viewProps} />}
          {view === "groceries" && <GroceriesView {...viewProps} />}
          {view === "subscriptions" && <SubscriptionsView {...viewProps} />}
          {view === "vehicles" && <VehiclesView {...viewProps} />}
          {view === "members" && <MembersView {...viewProps} />}
          {view === "budgets" && <BudgetsView {...viewProps} />}
          {view === "savings" && <SavingsView {...viewProps} />}
          {view === "stats" && <StatsView {...viewProps} />}
          {view === "incomes" && <IncomesView {...viewProps} />}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 backdrop-blur-xl"
        style={{
          background: darkMode ? "rgba(13,14,23,0.92)" : "rgba(255,255,255,0.92)",
          borderTop: "1px solid var(--color-border-light)"
        }}>
        <div className="flex justify-around py-2">
          {[navItems[0], navItems[2], navItems[1], navItems[4], navItems[9]].map((item) => {
            const Icon = item.icon;
            const active = view === item.key;
            return (
              <button key={item.key} onClick={() => setView(item.key)}
                className="flex flex-col items-center gap-0.5 py-1 px-3"
                style={{ color: active ? "var(--color-brand-500)" : "var(--color-text-tertiary)" }}>
                <Icon size={20} />
                <span className="text-[10px] font-medium">{item.label.split(" ")[0]}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
