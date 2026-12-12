import { useEffect, useState } from "react";
import type { WeightEntry } from "./types/WeightEntry";
import { loadWeights, saveWeights } from "./utils/storage";
import AddWeight from "./components/AddWeight";
import WeightList from "./components/WeightList";
import WeightChart from "./components/WeightChart";
import type { MeasurementEntry } from "./types/MeasurementEntry";
import MeasurementForm from "./components/MeasurementForm";
import MeasurementList from "./components/MeasurementList";
import {
  loadMeasurements,
  saveMeasurements,
} from "./utils/measurementStorage";
import MeasurementChart from "./components/MeasurementChart";
import type { WeeklyWeightEntry } from "./types/WeeklyWeightEntry";
import {
  loadWeeklyWeights,
  saveWeeklyWeights,
} from "./utils/weeklyWeightStorage";
import WeeklyWeightLog from "./components/WeeklyWeightLog";

function App() {
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [measurements, setMeasurements] = useState<MeasurementEntry[]>(loadMeasurements);
  const [weeklyWeights, setWeeklyWeights] = useState<WeeklyWeightEntry[]>(loadWeeklyWeights);

  useEffect(() => {
    setEntries(loadWeights());
  }, []);

  useEffect(() => {
    saveWeights(entries);
  }, [entries]);
  
  useEffect(() => {
    saveMeasurements(measurements);
}, [measurements]);

  useEffect(() => {
  saveWeeklyWeights(weeklyWeights);
}, [weeklyWeights]);

  function addEntry(entry: WeightEntry) {
    setEntries([...entries, entry]);
  }
  function deleteEntry(id: string) {
    setEntries(entries.filter(e => e.id !== id));
  }

  const handleAddMeasurement = (entry: MeasurementEntry) => {
    setMeasurements((current) => [entry, ...current]);
  };

  const handleDeleteMeasurement = (id: string) => {
    setMeasurements((current) =>
      current.filter((entry) => entry.id !== id)
    );
  };

  const handleAddWeeklyWeight = (entry: WeeklyWeightEntry) => {
  setWeeklyWeights((current) => {
    const existing = current.filter(
      (item) => item.date !== entry.date
    );

    return [...existing, entry].sort(
      (a, b) => a.date.localeCompare(b.date)
    );
  });
};

  const exportData = () => {

    const now = new Date();

  const data = {
    weights: entries,
    measurements: measurements,
  };

  const json = JSON.stringify(data, null, 2);

    const blob = new Blob([json], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `weight-tracker-${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}.json`;
    a.click();

    URL.revokeObjectURL(url);
  }

 const importData = (file: File) => {
  const reader = new FileReader();

  reader.onload = (e) => {
    try {
      const result = e.target?.result;

      if (typeof result !== "string") {
        alert("Could not read the file.");
        return;
      }

      const parsed = JSON.parse(result);

      // New format: weights + measurements
      if (
        parsed &&
        !Array.isArray(parsed) &&
        Array.isArray(parsed.weights) &&
        Array.isArray(parsed.measurements)
      ) {
        if (!confirm("This will replace your current data. Continue?")) {
          return;
        }

        setEntries(parsed.weights);
        setMeasurements(parsed.measurements);

        return;
      }

      // Old format: weights only
      if (Array.isArray(parsed)) {
        if (!confirm("This will replace your current weight data. Continue?")) {
          return;
        }

        setEntries(parsed);

        return;
      }

      alert("Invalid file format.");
    } catch (error) {
      console.error(error);
      alert("Failed to read file.");
    }
  };

  reader.readAsText(file);
};
  return (
  <div className="min-h-screen bg-gray-100 p-4">
    <div className="w-full max-w-none mx-auto">
      <h1 className="text-3xl font-bold text-center text-blue-600 mb-8">
        ⚖️ Weight Tracker
      </h1>

      {/* Weight section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Weight chart */}
        <div className="lg:col-span-2 bg-white shadow-md rounded-lg p-4 md:p-6">
          <h2 className="text-lg font-semibold mb-4">Progress</h2>
          <WeightChart entries={entries} />
        </div>

        {/* Weight controls and history */}
        <div className="space-y-6">
          <div className="flex flex-col gap-3">
            <button
              onClick={exportData}
              className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
            >
              Export data
            </button>

            <label className="cursor-pointer bg-gray-200 py-2 rounded text-center hover:bg-gray-300">
              Import data
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    importData(e.target.files[0]);
                  }
                }}
              />
            </label>
          </div>

          <div className="bg-white shadow-md rounded-lg p-4 md:p-6">
            <AddWeight onAdd={addEntry} />
          </div>

          <div className="bg-white shadow-md rounded-lg p-4 md:p-6">
            <WeightList
              entries={entries}
              onDelete={deleteEntry}
            />
          </div>
        </div>
        <div className="space-y-6">
          <WeeklyWeightLog
            entries={weeklyWeights}
            onAdd={handleAddWeeklyWeight}
          />
        </div>
      </div>

      {/* Measurement section */}
      <div className="mt-6 space-y-6">
        <MeasurementForm onAdd={handleAddMeasurement} />
        <MeasurementChart measurements={measurements} />
        <MeasurementList
          measurements={measurements}
          onDelete={handleDeleteMeasurement}
        />
      </div>
    </div>
  </div>
);
};
export default App;
