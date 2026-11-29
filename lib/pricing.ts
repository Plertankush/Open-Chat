/**
 * MOCK pricing and limits. Every number here is made up so the Pricing and limits page has
 * something to show. Replace this file with the real limit system (session limit and weekly limit)
 * when the backend exists.
 */

const BYTES_PER_MB = 1024 * 1024;
const BYTES_PER_GB = 1024 * BYTES_PER_MB;

export type Plan = {
  id: "free" | "pro" | "max";
  name: string;
  /** Room for files, artifacts and cluster files, in bytes. */
  storageBytes: number;
  /** Price per month, for example "$0". */
  price: string;
  tagline: string;
  features: readonly string[];
};

export type UsageLimit = {
  id: "session" | "weekly";
  label: string;
  used: number;
  total: number;
  /** When the counter starts again, in words. */
  resetsIn: string;
};

export const CURRENT_PLAN_ID: Plan["id"] = "free";

export const PLANS: readonly Plan[] = [
  {
    features: ["30 messages per session", "200 messages per week", "Ask mode"],
    id: "free",
    name: "Free",
    price: "$0",
    storageBytes: 500 * BYTES_PER_MB,
    tagline: "For trying Planwise.",
  },
  {
    features: [
      "150 messages per session",
      "1,500 messages per week",
      "Skills and Artifacts",
      "Plan mode when it launches",
    ],
    id: "pro",
    name: "Pro",
    price: "$12",
    storageBytes: 5 * BYTES_PER_GB,
    tagline: "For one person planning products.",
  },
  {
    features: [
      "Five times more than Pro",
      "Priority replies",
      "Early access to new modes",
    ],
    id: "max",
    name: "Max",
    price: "$39",
    storageBytes: 20 * BYTES_PER_GB,
    tagline: "For daily, heavy planning.",
  },
];

export const USAGE_LIMITS: readonly UsageLimit[] = [
  { id: "session", label: "Session limit", resetsIn: "2 hr 10 min", total: 30, used: 12 },
  { id: "weekly", label: "Weekly limit", resetsIn: "Monday, 5:30 AM", total: 200, used: 64 },
];
