// src/pages/PhysioProgress.jsx
import { useEffect, useState } from "react";
import { useAuth } from "../lib/AuthContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

const PHYSIO_HTTP_BASE = "https://raiselegexercise.onrender.com";

export default function PhysioProgress() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");

  const authUserId = isAuthenticated ? user.uid : null;

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        if (!isAuthenticated) {
          navigate('/login');
          return;
        }

        setLoading(true);
        setError("");

        const res = await axios.post(
          `${PHYSIO_HTTP_BASE}/progress_report`,
          {},
          { params: { user_id: authUserId } }
        );
        console.log("physio progress:", res.data);
        setProgress(res.data);
      } catch (err) {
        console.error("progress error:", err);
        if (err.response && err.response.status === 404) {
          setError("No physio sessions found for this user yet.");
        } else {
          setError("Could not load physio progress. Please try again later.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, authUserId]);

  const totalReps = progress?.total_reps ?? 0;
  const totalDuration = progress?.total_duration ?? 0;
  const sessionHistory = progress?.session_history ?? [];

  const formatDateTime = (iso) => {
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  const formatShortDate = (iso) => {
    try {
      const date = new Date(iso);
      return `${date.getMonth() + 1}/${date.getDate()}`;
    } catch {
      return iso;
    }
  };

  // Prepare chart data
  const chartData = sessionHistory.map((s, idx) => ({
    session: `S${idx + 1}`,
    date: formatShortDate(s.date),
    reps: s.reps,
    duration: parseFloat(s.duration.toFixed(1)),
  }));

  // Calculate average reps per session
  const avgReps = sessionHistory.length > 0 
    ? (totalReps / sessionHistory.length).toFixed(1) 
    : 0;

  // Calculate circular progress percentage (example: target 100 reps)
  const targetReps = 100;
  const repsProgress = Math.min((totalReps / targetReps) * 100, 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E8E7FF] via-[#C9D4FF] to-[#B5C5FF] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-7xl rounded-[32px] shadow-2xl bg-white/90 backdrop-blur-md border border-[#E6E2FF] px-6 py-8 md:px-10 md:py-10 space-y-8">        {/* Back Button */}
        <button
          onClick={() => navigate("/physiotherapy")}
          className="flex items-center gap-2 text-[#17153B] hover:text-[#4B3BCB] transition-colors"
        >
          <span>←</span>
          <span className="font-medium">Back to Exercise</span>
        </button>
                <div className="flex items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#4B3BCB] to-[#6B5DD3] px-4 py-1.5 text-xs font-medium text-white shadow-lg">
              Physiotherapy Progress
            </p>
            <h1 className="mt-4 text-xl md:text-2xl font-bold tracking-tight bg-gradient-to-r from-[#17153B] to-[#4B3BCB] bg-clip-text text-transparent">
              Your Raise‑Leg Exercise Report
            </h1>
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4B3BCB]"></div>
          </div>
        )}

        {error && !loading && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-6">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {!loading && !error && progress && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Total Reps Card */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 to-purple-700 p-6 text-white shadow-lg">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-8 -mt-8"></div>
                <div className="relative">
                  <p className="text-sm font-medium text-purple-100">Total Reps</p>
                  <p className="text-4xl font-bold mt-2">{totalReps}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-1.5 flex-1 bg-white/20 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-white rounded-full transition-all duration-500"
                        style={{ width: `${repsProgress}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-purple-100">{repsProgress.toFixed(0)}%</span>
                  </div>
                </div>
              </div>

              {/* Sessions Card */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 p-6 text-white shadow-lg">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-8 -mt-8"></div>
                <div className="relative">
                  <p className="text-sm font-medium text-blue-100">Sessions</p>
                  <p className="text-4xl font-bold mt-2">{sessionHistory.length}</p>
                  <p className="text-xs text-blue-100 mt-3">Completed workouts</p>
                </div>
              </div>

              {/* Total Duration Card */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 p-6 text-white shadow-lg">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-8 -mt-8"></div>
                <div className="relative">
                  <p className="text-sm font-medium text-indigo-100">Total Time</p>
                  <p className="text-4xl font-bold mt-2">{totalDuration.toFixed(1)}</p>
                  <p className="text-xs text-indigo-100 mt-3">seconds</p>
                </div>
              </div>

              {/* Average Reps Card */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500 to-violet-700 p-6 text-white shadow-lg">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-8 -mt-8"></div>
                <div className="relative">
                  <p className="text-sm font-medium text-violet-100">Avg per Session</p>
                  <p className="text-4xl font-bold mt-2">{avgReps}</p>
                  <p className="text-xs text-violet-100 mt-3">reps/session</p>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Reps Progress Chart */}
              <div className="rounded-2xl bg-white border border-[#E6E2FF] p-6 shadow-lg">
                <h2 className="text-lg font-semibold text-[#17153B] mb-4 flex items-center gap-2">
                  <span className="text-2xl">📈</span>
                  Reps Progress Over Time
                </h2>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorReps" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E6E2FF" />
                      <XAxis 
                        dataKey="date" 
                        stroke="#64748b"
                        style={{ fontSize: '12px' }}
                      />
                      <YAxis 
                        stroke="#64748b"
                        style={{ fontSize: '12px' }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#17153B', 
                          border: 'none',
                          borderRadius: '12px',
                          color: '#fff'
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="reps" 
                        stroke="#8b5cf6" 
                        strokeWidth={3}
                        fill="url(#colorReps)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[250px] flex items-center justify-center text-slate-400">
                    No session data yet
                  </div>
                )}
              </div>

              {/* Duration Chart */}
              <div className="rounded-2xl bg-white border border-[#E6E2FF] p-6 shadow-lg">
                <h2 className="text-lg font-semibold text-[#17153B] mb-4 flex items-center gap-2">
                  <span className="text-2xl">⏱️</span>
                  Session Duration
                </h2>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E6E2FF" />
                      <XAxis 
                        dataKey="date" 
                        stroke="#64748b"
                        style={{ fontSize: '12px' }}
                      />
                      <YAxis 
                        stroke="#64748b"
                        style={{ fontSize: '12px' }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#17153B', 
                          border: 'none',
                          borderRadius: '12px',
                          color: '#fff'
                        }}
                      />
                      <Bar 
                        dataKey="duration" 
                        fill="#6366f1" 
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[250px] flex items-center justify-center text-slate-400">
                    No session data yet
                  </div>
                )}
              </div>
            </div>

            {/* Session History and Details */}
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Session History */}
              <div className="lg:col-span-2 rounded-2xl bg-white border border-[#E6E2FF] p-6 shadow-lg">
                <h2 className="text-lg font-semibold text-[#17153B] mb-4 flex items-center gap-2">
                  <span className="text-2xl">📋</span>
                  Session History
                </h2>

                {sessionHistory.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-sm text-slate-500">
                      No sessions saved yet. Complete a physio session and stop it
                      with "Stop &amp; Save Session" to see your history here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                    {sessionHistory
                      .slice()
                      .reverse()
                      .map((s, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-4 rounded-xl bg-gradient-to-r from-[#F6F5FF] to-[#E8E7FF] px-4 py-3 hover:shadow-md transition-all"
                        >
                          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                            {sessionHistory.length - idx}
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-[#17153B] text-sm">
                              {formatDateTime(s.date)}
                            </p>
                            <p className="text-xs text-slate-500">
                              Duration: {s.duration.toFixed(1)}s
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-purple-600">{s.reps}</p>
                            <p className="text-xs text-slate-500">reps</p>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Progress Insights */}
              <div className="rounded-2xl bg-gradient-to-br from-[#17153B] to-[#4B3BCB] p-6 text-white shadow-lg">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <span className="text-2xl">💡</span>
                  Insights
                </h2>
                <div className="space-y-4 text-sm">
                  {progress.last_updated && (
                    <div className="bg-white/10 rounded-xl p-3">
                      <p className="text-white/70 text-xs">Last Updated</p>
                      <p className="font-semibold mt-1">{formatDateTime(progress.last_updated)}</p>
                    </div>
                  )}
                  
                  <div className="bg-white/10 rounded-xl p-3">
                    <p className="text-white/70 text-xs">Progress to Goal</p>
                    <div className="mt-2">
                      <div className="relative w-20 h-20 mx-auto">
                        <svg className="w-20 h-20 transform -rotate-90">
                          <circle
                            cx="40"
                            cy="40"
                            r="32"
                            stroke="rgba(255,255,255,0.2)"
                            strokeWidth="6"
                            fill="none"
                          />
                          <circle
                            cx="40"
                            cy="40"
                            r="32"
                            stroke="white"
                            strokeWidth="6"
                            fill="none"
                            strokeDasharray={`${2 * Math.PI * 32}`}
                            strokeDashoffset={`${2 * Math.PI * 32 * (1 - repsProgress / 100)}`}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-lg font-bold">{repsProgress.toFixed(0)}%</span>
                        </div>
                      </div>
                      <p className="text-center text-xs mt-2 text-white/70">
                        {totalReps} / {targetReps} reps
                      </p>
                    </div>
                  </div>

                  {sessionHistory.length > 1 && (
                    <div className="bg-white/10 rounded-xl p-3">
                      <p className="text-white/70 text-xs">Trend</p>
                      <p className="font-semibold mt-1">
                        {sessionHistory[sessionHistory.length - 1].reps >= 
                         sessionHistory[sessionHistory.length - 2].reps
                          ? "📈 Improving!"
                          : "Keep going! 💪"}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Raw Data (Collapsible) */}
            <details className="rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden">
              <summary className="cursor-pointer px-6 py-4 font-semibold text-slate-700 hover:bg-slate-100 transition-colors">
                🔍 View Raw Data (Debug)
              </summary>
              <div className="px-6 py-4 bg-[#17153B] text-white/90">
                <pre className="whitespace-pre-wrap break-words text-xs overflow-x-auto">
                  {JSON.stringify(progress, null, 2)}
                </pre>
              </div>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}
