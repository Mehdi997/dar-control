export function formatDZD(amount: number): string {
  return new Intl.NumberFormat("fr-DZ", {
    style: "decimal",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + " DA";
}

export function getMonthlyEquivalent(amount: number, frequency: string): number {
  switch (frequency) {
    case "weekly": return amount * 4.33;
    case "biweekly": return amount * 2.17;
    case "monthly": return amount;
    case "quarterly": return amount / 3;
    case "biannual": return amount / 6;
    case "annual": return amount / 12;
    default: return amount;
  }
}

export function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function getCurrentWeek(): string {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay() + 1);
  return start.toISOString().split("T")[0];
}

export function frequencyLabel(freq: string): string {
  const labels: Record<string, string> = {
    weekly: "Hebdomadaire",
    biweekly: "Bimensuel",
    monthly: "Mensuel",
    quarterly: "Trimestriel",
    biannual: "Semestriel",
    annual: "Annuel",
  };
  return labels[freq] || freq;
}

export function statusLabel(s: string): string {
  const labels: Record<string, string> = {
    paid: "Payée",
    unpaid: "Non payée",
    overdue: "En retard",
  };
  return labels[s] || s;
}

export const billCategories = [
  "Internet", "Téléphone", "Téléphone fixe", "Électricité", "Eau", "Gaz",
  "Loyer", "Crédit", "TV", "Streaming", "Assurance voiture",
  "Assurance habitation", "Mutuelle", "Autres"
];

export const groceryCategories = [
  "Fruits", "Légumes", "Viande", "Poisson", "Lait", "Boissons",
  "Hygiène", "Produits ménagers", "Bébé", "Animaux", "Autres"
];

export const budgetCategories = [
  "Courses", "Transport", "Maison", "Loisirs", "Santé", "Téléphone",
  "Internet", "Voitures", "Enfants", "Vêtements", "Restaurants",
  "Voyages", "Animaux", "Épargne", "Autres"
];

export const subscriptionSuggestions = [
  "Netflix", "Spotify", "YouTube Premium", "Disney+", "Amazon Prime",
  "Canal+", "PlayStation Plus", "Xbox Game Pass", "iCloud", "Google One"
];
