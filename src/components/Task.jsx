import React, { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";

const HABITS = ["Reading", "Exercise", "Meditation"];

const HABIT_COLORS = {
  Reading: "#a855f7", // purple-500
  Exercise: "#f97316", // orange-500
  Meditation: "#facc15", // yellow-400
};

const INITIAL_COMPLETIONS = [
  {
    id: 1,
    description: "I read IKIGAI today and meditated for 30 minutes.",
    habits: ["Reading", "Meditation"],
    date: "2025-04-02",
  },
];

const Task = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [completions, setCompletions] = useState(INITIAL_COMPLETIONS);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // Form State
  const [date, setDate] = useState("");
  const [selectedHabits, setSelectedHabits] = useState([]);
  const [description, setDescription] = useState("");

  // Calculate Chart Data dynamically
  const chartData = useMemo(() => {
    const counts = {
      Reading: 0,
      Exercise: 0,
      Meditation: 0,
    };

    completions.forEach((completion) => {
      completion.habits.forEach((habit) => {
        if (counts[habit] !== undefined) {
          counts[habit]++;
        }
      });
    });

    return Object.keys(counts).map((habit) => ({
      name: habit,
      count: counts[habit],
      color: HABIT_COLORS[habit],
    }));
  }, [completions]);

  const handleAddClick = () => {
    setIsEditing(false);
    setCurrentId(null);
    setDate(new Date().toISOString().split("T")[0]); // Default to today
    setSelectedHabits([]);
    setDescription("");
    setShowPopup(true);
  };

  const handleEditClick = (item) => {
    setIsEditing(true);
    setCurrentId(item.id);
    setDate(item.date);
    setSelectedHabits(item.habits);
    setDescription(item.description);
    setShowPopup(true);
  };

  const handleDeleteClick = (id) => {
    if (window.confirm("Are you sure you want to delete this entry?")) {
      setCompletions(completions.filter((c) => c.id !== id));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedHabits.length === 0) {
      alert("Please select at least one habit.");
      return;
    }

    if (isEditing) {
      setCompletions(
        completions.map((c) =>
          c.id === currentId
            ? { ...c, date, habits: selectedHabits, description }
            : c,
        ),
      );
    } else {
      const newCompletion = {
        id: Date.now(),
        date,
        habits: selectedHabits,
        description,
      };
      setCompletions([newCompletion, ...completions]);
    }
    setShowPopup(false);
  };

  const toggleHabit = (habit) => {
    if (selectedHabits.includes(habit)) {
      setSelectedHabits(selectedHabits.filter((h) => h !== habit));
    } else {
      setSelectedHabits([...selectedHabits, habit]);
    }
  };

  return (
    <div className="min-h-screen bg-stone-900 text-white p-6 font-sans flex flex-col relative">
      <h1 className="text-3xl font-bold mb-8">Habit Tracker</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Card 1: Update Progress */}
        <div className="bg-stone-600 rounded-2xl p-8 flex flex-col items-center justify-center min-h-[280px] shadow-lg">
          <h2 className="text-xl font-semibold mb-6 text-center text-white">
            Update Today's Progress
          </h2>
          <button
            onClick={handleAddClick}
            className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-md transition-colors shadow-md cursor-pointer"
          >
            + Add data
          </button>
        </div>

        {/* Card 2: Average Completions (Pie Chart) */}
        <div className="bg-stone-600 p-4 rounded-xl shadow-lg flex flex-col items-center justify-center relative min-h-[280px]">
          <h2 className="text-xl font-semibold italic mb-2 text-center text-white">
            Average Completions
          </h2>
          <div className="w-full h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#333",
                    border: "none",
                    color: "#fff",
                  }}
                  itemStyle={{ color: "#fff" }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: Top Habits Chart (Bar Chart) */}
        <div className="bg-stone-600 p-6 rounded-xl shadow-lg flex flex-col min-h-[280px]">
          <h2 className="text-xl font-semibold italic mb-4 text-white">
            Top Habits (All Time)
          </h2>
          <div className="flex-grow w-full bg-white rounded-lg p-2 text-gray-800">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={chartData}
                margin={{ top: 10, right: 30, left: 20, bottom: 5 }}
              >
                <XAxis type="number" hide />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={70}
                  tick={{ fontSize: 12, fill: "#333", fontWeight: "bold" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip cursor={{ fill: "transparent" }} />
                <Bar
                  dataKey="count"
                  barSize={15}
                  radius={[0, 10, 10, 0]}
                  background={{ fill: "#eee" }}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Completions Section */}
      <div className="mt-8">
        <h2 className="text-2xl font-semibold italic mb-6 text-white">
          Recent Habit Completions
        </h2>

        <div className="space-y-4">
          {completions.map((item) => (
            <div
              key={item.id}
              className="bg-white text-gray-800 rounded-xl shadow-md px-6 py-4 flex items-center justify-between hover:shadow-lg transition"
            >
              {/* LEFT */}
              <div>
                <p className="font-medium">{item.description}</p>

                <div className="flex gap-3 mt-2 text-xs text-gray-500">
                  {item.habits.map((habit, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-gray-100 rounded-full"
                    >
                      {habit}
                    </span>
                  ))}
                </div>
              </div>

              {/* RIGHT */}
              <div className="flex items-center gap-4">
                <span className="text-orange-500 font-semibold">
                  {item.date}
                </span>

                <button
                  onClick={() => handleDeleteClick(item.id)}
                  className="w-9 h-9 rounded-lg bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow cursor-pointer transition-colors"
                >
                  ✕
                </button>

                <button
                  onClick={() => handleEditClick(item)}
                  className="w-9 h-9 rounded-lg bg-yellow-400 hover:bg-yellow-500 text-white flex items-center justify-center shadow cursor-pointer transition-colors"
                >
                  ✎
                </button>
              </div>
            </div>
          ))}
          {completions.length === 0 && (
            <p className="text-gray-400">No recent activity.</p>
          )}
        </div>
      </div>

      {/* POPUP MODAL */}
      {showPopup && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-2xl p-6 w-96 animate-fade-in text-gray-800">
            <h3 className="text-xl font-bold mb-4 text-center text-gray-900">
              What Did You Do Today?
            </h3>

            <div className="flex items-center gap-2 mb-4">
              <label className="font-medium text-gray-700">Date:</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
              />
            </div>

            <div className="mb-4 space-y-2">
              {HABITS.map((habit) => (
                <div key={habit} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={habit}
                    checked={selectedHabits.includes(habit)}
                    onChange={() => toggleHabit(habit)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                  />
                  <label
                    htmlFor={habit}
                    className="text-gray-700 cursor-pointer"
                  >
                    {habit}
                  </label>
                </div>
              ))}
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Short Description:
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter a short description"
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={handleSubmit}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded transition-colors"
              >
                Submit
              </button>
              <button
                onClick={() => setShowPopup(false)}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Task;
