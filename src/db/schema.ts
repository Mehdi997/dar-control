import { pgTable, text, integer, real, boolean, timestamp, jsonb, serial } from "drizzle-orm/pg-core";

export const household = pgTable("household", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().default("Ma Maison"),
  currency: text("currency").notNull().default("DZD"),
  setupComplete: boolean("setup_complete").notNull().default(false),
  weeklyGroceryBudget: real("weekly_grocery_budget").default(0),
  leisureBudget: real("leisure_budget").default(0),
  healthBudget: real("health_budget").default(0),
  clothingBudget: real("clothing_budget").default(0),
  childrenBudget: real("children_budget").default(0),
  homeBudget: real("home_budget").default(0),
  transportBudget: real("transport_budget").default(0),
  customCategories: jsonb("custom_categories").$type<string[]>().default([]),
  theme: text("theme").default("light"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const members = pgTable("members", {
  id: serial("id").primaryKey(),
  householdId: integer("household_id").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("adult"), // adult, child
  avatar: text("avatar"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const incomes = pgTable("incomes", {
  id: serial("id").primaryKey(),
  householdId: integer("household_id").notNull(),
  memberId: integer("member_id").notNull(),
  label: text("label").notNull(),
  amount: real("amount").notNull(),
  frequency: text("frequency").notNull().default("monthly"), // monthly, weekly, biweekly, annual
  createdAt: timestamp("created_at").defaultNow(),
});

export const bills = pgTable("bills", {
  id: serial("id").primaryKey(),
  householdId: integer("household_id").notNull(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  amount: real("amount").notNull(),
  frequency: text("frequency").notNull().default("monthly"),
  dueDate: text("due_date"),
  responsibleMemberId: integer("responsible_member_id"),
  splitType: text("split_type").default("single"), // single, equal, custom
  splitConfig: jsonb("split_config").$type<Record<string, number>>(),
  status: text("status").notNull().default("unpaid"), // paid, unpaid, overdue
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  householdId: integer("household_id").notNull(),
  memberId: integer("member_id"),
  category: text("category").notNull(),
  label: text("label").notNull(),
  amount: real("amount").notNull(),
  date: text("date").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  householdId: integer("household_id").notNull(),
  name: text("name").notNull(),
  amount: real("amount").notNull(),
  renewalDate: text("renewal_date"),
  memberId: integer("member_id"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const vehicles = pgTable("vehicles", {
  id: serial("id").primaryKey(),
  householdId: integer("household_id").notNull(),
  name: text("name").notNull(),
  plate: text("plate"),
  mileage: real("mileage").default(0),
  fuelBudget: real("fuel_budget").default(0),
  insuranceCompany: text("insurance_company"),
  insuranceAmount: real("insurance_amount"),
  insuranceExpiry: text("insurance_expiry"),
  nextOilChange: text("next_oil_change"),
  nextOilChangeMileage: real("next_oil_change_mileage"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const vehicleLogs = pgTable("vehicle_logs", {
  id: serial("id").primaryKey(),
  vehicleId: integer("vehicle_id").notNull(),
  type: text("type").notNull(), // fuel, oil_change, repair, tire, inspection
  amount: real("amount").notNull(),
  mileage: real("mileage"),
  date: text("date").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const groceryItems = pgTable("grocery_items", {
  id: serial("id").primaryKey(),
  householdId: integer("household_id").notNull(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  amount: real("amount"),
  purchased: boolean("purchased").notNull().default(false),
  favorite: boolean("favorite").notNull().default(false),
  weekOf: text("week_of"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const budgets = pgTable("budgets", {
  id: serial("id").primaryKey(),
  householdId: integer("household_id").notNull(),
  category: text("category").notNull(),
  allocated: real("allocated").notNull().default(0),
  month: text("month").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const savingsGoals = pgTable("savings_goals", {
  id: serial("id").primaryKey(),
  householdId: integer("household_id").notNull(),
  name: text("name").notNull(),
  targetAmount: real("target_amount").notNull(),
  currentAmount: real("current_amount").notNull().default(0),
  deadline: text("deadline"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  householdId: integer("household_id").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(), // bill, vehicle, budget, subscription, reminder
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});
