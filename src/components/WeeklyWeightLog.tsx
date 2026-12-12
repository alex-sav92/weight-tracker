
import { useState } from "react";
import type { WeeklyWeightEntry } from "../types/WeeklyWeightEntry";
import { formatDate } from "../utils/date";

type Props = {
  entries: WeeklyWeightEntry[];
  onAdd: (entry: WeeklyWeightEntry) => void;
};

const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function getLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getMonday(date: Date): Date {
  const monday = new Date(date);
  const day = monday.getDay();

  monday.setDate(monday.getDate() + (day === 0 ? -6 : 1 - day));
  monday.setHours(0, 0, 0, 0);

  return monday;
}

export default function WeeklyWeightLog({ entries, onAdd }: Props) {
  const today = new Date();
  const todayString = getLocalDateString(today);
  const monday = getMonday(today);

  const [todayValue, setTodayValue] = useState(() => {
    return entries.find((entry) => entry.date === todayString)
      ?.weight.toString() ?? "";
  });

  const weekDays = DAY_NAMES.map((day, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);

    const dateString = getLocalDateString(date);

    return {
      day,
      date: dateString,
      weight: entries.find((entry) => entry.date === dateString)?.weight,
      isToday: dateString === todayString,
      isFuture: dateString > todayString,
    };
  });

  const average =
    entries.length > 0
      ? entries.reduce((sum, entry) => sum + entry.weight, 0) /
        entries.length
      : null;

  const handleSave = () => {
    if (todayValue.trim() === "") return;

    const weight = Number(todayValue);

    if (!Number.isFinite(weight) || weight <= 0) {
      alert("Please enter a valid positive weight.");
      return;
    }

    onAdd({
      date: todayString,
      weight,
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-semibold">
          Weekly Weight Log
        </h2>
        <span className="text-sm text-gray-500">
          {entries.length} / 7 entries
        </span>
      </div>

      <div className="space-y-3">
        {weekDays.map((item) => (
          <div
            key={item.date}
            className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3"
          >
            <div className="min-w-0">
              <p className="font-medium text-gray-800">
                {item.day}
                {item.isToday && (
                  <span className="ml-2 text-xs text-blue-600">
                    Today
                  </span>
                )}
              </p>
              <p className="text-xs text-gray-500">
                {formatDate(item.date)}
              </p>
            </div>

            {item.isToday ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={todayValue}
                  onChange={(e) => setTodayValue(e.target.value)}
                  placeholder="kg"
                  className="w-24 border border-gray-300 rounded-lg px-3 py-2 text-gray-900"
                />
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!todayValue.trim()}
                  className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-blue-700 disabled:bg-gray-300"
                >
                  Save
                </button>
              </div>
            ) : item.isFuture ? (
              <span className="text-sm text-gray-400">—</span>
            ) : (
              <span className="text-gray-700 font-medium">
                {item.weight !== undefined
                  ? `${item.weight} kg`
                  : "Not entered"}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 bg-blue-50 rounded-lg p-4 text-center">
        <p className="text-sm text-gray-600">
          Weekly average
        </p>
        <p className="text-3xl font-bold text-blue-600">
          {average !== null ? `${average.toFixed(2)} kg` : "—"}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Based on {entries.length} recorded{" "}
          {entries.length === 1 ? "day" : "days"}
        </p>
      </div>
    </div>
  );
}
