export interface ViewProps {
  household: any;
  hid: number;
  membersList: any[];
  incomesList: any[];
  billsList: any[];
  expensesList: any[];
  subsList: any[];
  vehiclesList: any[];
  groceriesList: any[];
  budgetsList: any[];
  savingsList: any[];
  notifsList: any[];
  totalMonthlyIncome: number;
  totalMonthlyBills: number;
  totalMonthlyExpenses: number;
  totalMonthlySubs: number;
  totalSpent: number;
  remaining: number;
  fetchAll: () => Promise<void>;
  setView: (v: any) => void;
}
