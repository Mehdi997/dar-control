"use client";
import { useEffect, useState } from "react";
import SetupWizard from "@/components/SetupWizard";
import AppShell from "@/components/AppShell";

export default function Home() {
  const [household, setHousehold] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("dar-dark");
    if (saved === "true") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
    fetchHousehold();
  }, []);

  const toggleDark = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem("dar-dark", String(next));
    if (next) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  };

  async function fetchHousehold() {
    try {
      const res = await fetch("/api/household");
      const data = await res.json();
      setHousehold(data);
    } catch { }
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--color-surface)" }}>
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
            <span className="text-white text-xl font-bold">D</span>
          </div>
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!household || !household.setupComplete) {
    return <SetupWizard onComplete={(h: any) => setHousehold(h)} darkMode={darkMode} toggleDark={toggleDark} />;
  }

  return <AppShell household={household} darkMode={darkMode} toggleDark={toggleDark} onHouseholdUpdate={setHousehold} />;
}
