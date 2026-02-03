"use server";

import fs from "fs";
import path from "path";

export interface BalanceSnapshot {
  timestamp: number;
  balanceEth: number;
  type: "before" | "after";
}

const HISTORY_FILE = path.join(process.cwd(), ".balance-history.json");

function loadHistory(): Map<string, BalanceSnapshot[]> {
  try {
    if (fs.existsSync(HISTORY_FILE)) {
      const data = fs.readFileSync(HISTORY_FILE, "utf-8");
      const parsed = JSON.parse(data);
      const map = new Map<string, BalanceSnapshot[]>();
      for (const [key, value] of Object.entries(parsed)) {
        map.set(key, value as BalanceSnapshot[]);
      }
      return map;
    }
  } catch {
    // ignore read errors
  }
  return new Map();
}

function saveHistory(history: Map<string, BalanceSnapshot[]>): void {
  try {
    const obj: Record<string, BalanceSnapshot[]> = {};
    for (const [key, value] of history.entries()) {
      obj[key] = value;
    }
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(obj, null, 2));
  } catch {
    // ignore write errors
  }
}

export async function recordBalanceChange(
  address: string,
  oldBalance: number,
  newBalance: number,
): Promise<void> {
  const key = address.toLowerCase();
  const history = loadHistory();
  const existing = history.get(key) || [];
  const now = Date.now();

  existing.push({
    timestamp: now - 1,
    balanceEth: oldBalance,
    type: "before",
  });

  existing.push({
    timestamp: now,
    balanceEth: newBalance,
    type: "after",
  });

  const trimmed = existing.slice(-500);
  history.set(key, trimmed);
  saveHistory(history);
}

export async function getBalanceHistory(
  address: string,
): Promise<BalanceSnapshot[]> {
  const key = address.toLowerCase();
  const history = loadHistory();
  return history.get(key) || [];
}

export async function clearBalanceHistory(address: string): Promise<void> {
  const key = address.toLowerCase();
  const history = loadHistory();
  history.delete(key);
  saveHistory(history);
}
