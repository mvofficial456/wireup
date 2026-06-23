import React, { useState } from "react";
import { Task, Schedule, Habit } from "../types";
import { Zap, Flame, Clock, Plus, CheckCircle, Info, Sparkles, AlertTriangle, Play } from "lucide-react";
import GlassCard from "./GlassCard";

interface DashboardViewProps {
  tasks: Task[];
  schedules: Schedule[];
  habits: Habit[];
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: "Pending" | "In Progress" | "Completed" | "Missed") => void;
  onQuickTaskCreated: (taskData: any) => void;
  onActiveFocusTab: () => void;
}

export default function DashboardView({
  tasks,
  schedules,
  habits,
  onToggleSubtask,
  onUpdateTaskStatus,
  onQuickTaskCreated,
  onActiveFocusTab,
}: DashboardViewProps) {
  const [quickInput, setQuickInput] = useState("");
  const [loadingQuick, setLoadingQuick] = useState(false);

  // Focus Task: find highest priority, highest risk pending task
  const focusTask = tasks.find((t) => t.status !== "Completed" && t.priority === "Critical") ||
                    tasks.find((t) => t.status !== "Completed" && t.priority === "High") ||
                    tasks.find((t) => t.status !== "Completed");

  // Deadline countdown tracker helper
  const getDaysLeft = (deadlineStr: string): number => {
    const diff = new Date(deadlineStr).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const handleQuickWireUp = async () => {
    if (!quickInput.trim()) return;
    setLoadingQuick(true);
    try {
      const response = await fetch("/api/task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: quickInput }),
      });
      const data = await response.json();

      const taskToSave = {
        title: data.title || quickInput,
        deadline: data.deadline || new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedHours: data.estimatedHours || 4,
        completedHours: 0,
        difficulty: data.difficulty || "Medium",
        priority: data.priority || "High",
        status: "Pending",
        riskLevel: data.riskLevel || "Medium",
        riskPercentage: data.riskPercentage || 45,
        subtasks: data.subtasks ? data.subtasks.map((s: any, idx: number) => ({
          id: `qsub_${Date.now()}_${idx}`,
          title: s.title,
          completed: false,
        })) : [],
      };

      onQuickTaskCreated(taskToSave);
      setQuickInput("");
      alert("Successfully parsed task and integrated into database!");
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingQuick(false);
    }
  };

  // Calculations for Deadline Risk Matrix
  const highRiskCount = tasks.filter((t) => t.status !== "Completed" && t.riskLevel === "High").length;
  const mediumRiskCount = tasks.filter((t) => t.status !== "Completed" && t.riskLevel === "Medium").length;
  const overallRiskScore = tasks.length > 0 
    ? Math.round(tasks.reduce((sum, t) => sum + (t.status !== "Completed" ? t.riskPercentage : 0), 0) / tasks.length) 
    : 15;

  return (
    <div className="space-y-6 w-full">
      {/* Top Banner Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 w-full">
        
        {/* Priority Focus Card - Current Mission */}
        <div className="lg:col-span-8 bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-4 sm:p-6 flex flex-col relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full translate-x-10 -translate-y-10"></div>
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
            <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 text-[10px] sm:text-xs font-bold uppercase rounded-full tracking-widest border border-indigo-500/30">
              Current Mission Focus
            </span>
            {focusTask && (
              <span className="text-slate-400 text-[10px] sm:text-xs font-medium">
                Due: {new Date(focusTask.deadline).toLocaleDateString()} ({getDaysLeft(focusTask.deadline)}h left)
              </span>
            )}
          </div>

          {focusTask ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white break-words">{focusTask.title}</h2>
                <p className="text-slate-400 text-xs sm:text-sm mt-1">
                  AI has broken this into {focusTask.subtasks.length} sub-milestones optimized for your habits.
                </p>
              </div>

              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1 bg-white/5 rounded-2xl p-4 sm:p-5 border border-white/5">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-xs font-bold uppercase text-slate-400">Step Checklist</span>
                    <span className="text-xs text-indigo-400 font-extrabold">
                      {Math.round((focusTask.subtasks.filter((s) => s.completed).length / Math.max(1, focusTask.subtasks.length)) * 100)}% Complete
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    {focusTask.subtasks.map((st) => (
                      <div
                        key={st.id}
                        onClick={() => onToggleSubtask(focusTask.id, st.id)}
                        className="flex items-start gap-3 text-xs sm:text-sm cursor-pointer select-none group/item"
                      >
                        <div className={`w-4 h-4 shrink-0 border rounded-sm flex items-center justify-center transition-all mt-0.5 ${
                          st.completed 
                            ? "border-indigo-500 bg-indigo-500/30 text-indigo-400" 
                            : "border-slate-500 group-hover/item:border-indigo-400"
                        }`}>
                          {st.completed && <CheckCircle className="w-3 h-3" />}
                        </div>
                        <span className={`transition-all flex-1 break-words leading-relaxed ${st.completed ? "line-through text-slate-500 animate-pulse" : "text-slate-300"}`}>
                          {st.title}
                        </span>
                      </div>
                    ))}
                  </div>
                  
                  {focusTask.recommendedDailyPlan && (
                    <div className="mt-4 pt-4 border-t border-white/5">
                      <span className="text-[10px] font-bold uppercase text-slate-400 mb-3 flex items-center gap-1.5"><Zap className="w-3 h-3 text-emerald-400" /> Recommended Daily Plan</span>
                      <p className="text-xs text-slate-300 leading-relaxed bg-black/20 p-4 rounded-xl border border-white/5 break-words">
                        {focusTask.recommendedDailyPlan}
                      </p>
                    </div>
                  )}
                </div>

                <div className="w-full md:w-48 shrink-0 flex flex-col justify-center items-center bg-indigo-500/10 rounded-2xl border border-indigo-500/20 py-6 md:py-0">
                  <span className="text-indigo-400 text-[10px] sm:text-xs font-bold mb-1.5 uppercase tracking-wider">RISK GRADIENT</span>
                  <span className={`text-4xl sm:text-5xl font-extrabold tracking-tighter ${focusTask.riskLevel === "High" ? "text-red-400" : focusTask.riskLevel === "Medium" ? "text-orange-400" : "text-emerald-400"}`}>
                    {focusTask.riskLevel}
                  </span>
                  <span className="text-[10px] opacity-60 mt-2 uppercase tracking-wider font-semibold">
                    {focusTask.riskPercentage}% Critical
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-500 flex flex-col items-center justify-center h-full min-h-[250px]">
              <Sparkles className="w-10 h-10 mx-auto mb-3 text-slate-600 animate-bounce" />
              <p className="text-sm font-bold text-slate-400">Workspace cleared! No pending missions.</p>
              <p className="text-xs text-slate-500 mt-1">Wire up a new task with our Smart Synthesizer below to begin.</p>
            </div>
          )}
        </div>

        {/* Risk Radar Card - Deadline Risk Matrix */}
        <div className="lg:col-span-4 bg-gradient-to-br from-purple-900/20 to-indigo-900/20 backdrop-blur-md border border-white/10 rounded-3xl p-5 sm:p-6 flex flex-col">
          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-300 mb-6 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-indigo-400" /> Deadline Risk Matrix
          </h3>
          
          <div className="flex-1 flex flex-col items-center justify-center py-4">
            <div className="relative">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle cx="64" cy="64" r="58" stroke="rgba(255,255,255,0.05)" strokeWidth="8" fill="transparent" />
                <circle
                  cx="64"
                  cy="64"
                  r="58"
                  stroke="#6366f1"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="364"
                  strokeDashoffset={364 - (364 * Math.min(100, Math.max(0, overallRiskScore))) / 100}
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold text-white tracking-tighter">{overallRiskScore}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Risk Index</span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <div className="flex justify-between items-center text-xs mb-2">
                <span className="text-slate-400 font-bold uppercase tracking-wider">High Risk</span>
                <span className="text-red-400 font-extrabold">{highRiskCount} Tasks</span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                <div className="bg-red-500 h-full transition-all duration-1000" style={{ width: `${tasks.length > 0 ? (highRiskCount / tasks.length) * 100 : 0}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center text-xs mb-2">
                <span className="text-slate-400 font-bold uppercase tracking-wider">Medium Risk</span>
                <span className="text-orange-400 font-extrabold">{mediumRiskCount} Tasks</span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                <div className="bg-orange-500 h-full transition-all duration-1000" style={{ width: `${tasks.length > 0 ? (mediumRiskCount / tasks.length) * 100 : 0}%` }}></div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* AI Smart Input Bar */}
      <GlassCard className="p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 border-indigo-500/20 w-full relative overflow-hidden">
        <div className="flex items-center gap-3 w-full">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-indigo-600/20 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-400 animate-pulse" />
          </div>
          <input
            type="text"
            value={quickInput}
            onChange={(e) => setQuickInput(e.target.value)}
            disabled={loadingQuick}
            placeholder="Talk to WireUp: 'Build a new portfolio...'"
            className="bg-transparent border-none focus:ring-0 flex-1 text-sm sm:text-md text-white placeholder:text-slate-500 outline-none min-w-0 py-2 sm:py-3 px-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleQuickWireUp();
            }}
          />
        </div>
        <button
          onClick={handleQuickWireUp}
          disabled={loadingQuick || !quickInput.trim()}
          className="w-full sm:w-fit px-6 py-3 sm:py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl sm:rounded-2xl font-bold text-[10px] sm:text-xs transition-colors shadow-lg shadow-indigo-500/20 shrink-0 tracking-widest cursor-pointer uppercase"
        >
          {loadingQuick ? "WIRING UP..." : "WIRE UP"}
        </button>
      </GlassCard>

      {/* Upcoming Deadlines status panel */}
      <GlassCard className="flex flex-col p-4 sm:p-6 w-full">
          <div className="flex flex-wrap justify-between items-center mb-4 sm:mb-5 gap-3">
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-300 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400 shrink-0" /> Upcoming Deadlines
            </h3>
            <span className="text-[9px] sm:text-[10px] font-bold bg-white/10 px-2 py-1 rounded-md text-slate-400 tracking-wider">ACTIVE LIST</span>
          </div>

          <div className="space-y-3 flex-1">
            {tasks.filter((t) => t.status !== "Completed").slice(0, 4).length > 0 ? tasks.filter((t) => t.status !== "Completed").slice(0, 4).map((task) => (
              <div key={task.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-slate-900/40 hover:bg-slate-900/60 transition-colors border border-white/5 p-3 sm:p-4 rounded-xl sm:rounded-2xl group/task">
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold text-white truncate pr-2">{task.title}</h4>
                  <p className="text-[10px] sm:text-xs text-slate-500 mt-1.5 flex items-center gap-1.5 font-mono uppercase font-semibold">
                    <Clock className="w-3 h-3 opacity-50 shrink-0" /> Due: {new Date(task.deadline).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
                  <span className={`px-2 py-1 sm:px-2.5 sm:py-1 rounded text-[9px] font-extrabold uppercase tracking-wider flex items-center gap-1 w-fit ${
                    task.priority === "Critical" 
                      ? "bg-red-500/10 text-red-400 border border-red-500/20" 
                      : task.priority === "High"
                        ? "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                        : "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                  }`}>
                    {task.priority === "Critical" && <Flame className="w-3 h-3" />}
                    {task.priority}
                  </span>
                  <button
                    onClick={() => onUpdateTaskStatus(task.id, "Completed")}
                    className="p-1.5 text-slate-500 hover:text-emerald-400 hover:bg-emerald-400/10 rounded-lg transition-all active:scale-95"
                    title="Mark Completed"
                  >
                    <CheckCircle className="w-5 h-5 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center mt-4 sm:mt-6 p-4 sm:p-6 border border-dashed border-white/10 rounded-xl sm:rounded-2xl">
                <CheckCircle className="w-8 h-8 sm:w-8 sm:h-8 text-emerald-500/50 mb-2" />
                <p className="text-xs sm:text-sm text-slate-500 text-center">No upcoming pending deadlines. Excellent work!</p>
              </div>
            )}
          </div>
        </GlassCard>

    </div>
  );
}
