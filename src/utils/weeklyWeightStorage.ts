
import type { WeeklyWeightEntry } from "../types/WeeklyWeightEntry";

const KEY = "weeklyWeightEntries";

// Returns the Monday of the week containing the supplied date.
function getMonday(date: Date): Date {
  const result = new Date(date);
  const day = result.getDay();

  // Sunday = 0, Monday = 1, etc.
  const difference = day === 0 ? -6 : 1 - day;

  result.setDate(result.getDate() + difference);
  result.setHours(0, 0, 0, 0);

  return result;
}

// Converts a Date to YYYY-MM-DD using local time.
function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function loadWeeklyWeights(): WeeklyWeightEntry[] {
  const raw = localStorage.getItem(KEY);

  if (!raw) return [];

  try {
    const saved: WeeklyWeightEntry[] = JSON.parse(raw);

    if (!Array.isArray(saved)) return [];

    const currentMonday = formatDate(getMonday(new Date()));

    // Keep only entries belonging to the current week.
    const currentWeekEntries = saved.filter(
      (entry) =>
        entry.date >= currentMonday &&
        entry.date <= formatDate(new Date())
    );

    saveWeeklyWeights(currentWeekEntries);

    return currentWeekEntries;
  } catch {
    return [];
  }
}

export function saveWeeklyWeights(entries: WeeklyWeightEntry[]) {
  localStorage.setItem(KEY, JSON.stringify(entries));
}
