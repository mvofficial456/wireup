import React, { useState } from "react";
import { 
  Sparkles, 
  BrainCircuit, 
  Calendar as CalendarIcon, 
  Clock, 
  AlertTriangle, 
  Plus, 
  CheckCircle, 
  Shuffle, 
  HeartHandshake
} from "lucide-react";
import { Task, Subtask } from "../types";

interface AddTaskProps {
  onSaveTask: (task: Omit<Task, "id" | "userId" | "createdAt">) => void;
}

export default function AddTaskView({ onSaveTask }: AddTaskProps) {
  // Input prompt state
  const [nlpPrompt, setNlpPrompt] = useState("");
  const [extracting, setExtracting] = useState(false);

  // Editable task parameters state
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [estimatedHours, setEstimatedHours] = useState(4);
  const [difficulty, setDifficulty] = useState<"Low" | "Medium" | "High">("Medium");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High" | "Critical">("High");
  const [riskScore, setRiskScore] = useState(30);
  const [riskLevel, setRiskLevel] = useState<"Low" | "Medium" | "High">("Medium");
  const [recommendedDailyPlan, setRecommendedDailyPlan] = useState("");
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  
  // UI states
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  // Call the express parser endpoint
  const handleAIExtract = async () => {
    if (!nlpPrompt.trim()) return;
    setExtracting(true);
    try {
      const response = await fetch("/api/task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: nlpPrompt })
      });
      const data = await response.json();
      
      // Update form values with AI analysis
      setTitle(data.title || "");
      
      // Format deadline to YYYY-MM-DD for standard date picker input
      if (data.deadline) {
        const dateObj = new Date(data.deadline);
        if (!isNaN(dateObj.getTime())) {
          setDeadline(dateObj.toISOString().split("T")[0]);
        } else {
          setDeadline(new Date().toISOString().split("T")[0]);
        }
      } else {
        setDeadline(new Date().toISOString().split("T")[0]);
      }

      setEstimatedHours(data.estimatedHours || 4);
      setDifficulty(data.difficulty || "Medium");
      setPriority(data.priority || "High");
      setRiskScore(data.riskPercentage || 30);
      setRiskLevel(data.riskLevel || "Medium");
      setRecommendedDailyPlan(data.recommendedDailyPlan || "");
      setSubtasks(data.subtasks || []);
    } catch (err) {
      console.error(err);
    } finally {
      setExtracting(false);
    }
  };

  // Add custom manual subtask
  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    const item: Subtask = {
      id: Math.random().toString(36).substring(7),
      title: newSubtaskTitle.trim(),
      completed: false
    };
    setSubtasks([...subtasks, item]);
    setNewSubtaskTitle("");
  };

  // Remove helper
  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter(sub => sub.id !== id));
  };

  // Save the full task
  const handleConfirmSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    onSaveTask({
      title,
      deadline: deadline || new Date().toISOString().split("T")[0],
      estimatedHours,
      difficulty,
      priority,
      status: "todo",
      riskScore,
      riskLevel,
      recommendedDailyPlan,
      subtasks
    });

    // Reset fields
    setTitle("");
    setDeadline("");
    setNlpPrompt("");
    setSubtasks([]);
    setEstimatedHours(3);
    setRecommendedDailyPlan("");
    
    // Success feedback
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
    }, 4000);
  };

  // Presets helper for quick testing
  const presets = [
    "Complete DSA assignment by Friday.",
    "Build portfolio website in 8 hours.",
    "Prepare slides for meeting tomorrow.",
    "Study for math midterm next Tuesday."
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-1 sm:gap-2">
        <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-indigo-400 shrink-0" />
          Proactive Task Extraction
        </h2>
        <p className="text-slate-400 text-xs sm:text-sm">
          Input your raw natural language command. Our server-side Gemini module will intelligently parse scope, risk, deadlines, and generate a micro-step burndown blueprint.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Left Column: Natural Language Input & Pre-sets (Span 1) */}
        <div className="space-y-4 sm:space-y-6">
          <div className="glass-panel p-4 sm:p-5 rounded-2xl relative overflow-hidden">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-400 font-mono mb-3 sm:mb-4 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
              Smart Entry Bar
            </h3>
            <div className="space-y-3">
              <textarea
                value={nlpPrompt}
                onChange={(e) => setNlpPrompt(e.target.value)}
                placeholder="Example: Complete DSA assignment by Friday afternoon. Estimated around 6 hours of work."
                rows={4}
                className="w-full p-3.5 sm:p-4 bg-slate-900 border border-white/5 rounded-2xl text-[13px] sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none leading-relaxed"
              />
              <button
                type="button"
                onClick={handleAIExtract}
                disabled={extracting || !nlpPrompt.trim()}
                className="w-full py-3 sm:py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 active:scale-[0.98]"
              >
                {extracting ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin w-4 h-4 border-2 border-white/50 border-t-white rounded-full" />
                    Analyzing Prompt...
                  </span>
                ) : (
                  <>
                    <BrainCircuit className="w-4.5 h-4.5 shrink-0" />
                    <span>Run Gemini AI Extraction</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Presets */}
            <div className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-white/5 space-y-2.5">
              <span className="text-[10px] font-semibold text-slate-500 uppercase font-mono block">Suggested Presets:</span>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {presets.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setNlpPrompt(p)}
                    className="p-1.5 px-2.5 sm:p-1 sm:px-2.5 bg-slate-950 hover:bg-slate-900 border border-white/5 text-[10px] text-slate-300 sm:text-slate-400 hover:text-white rounded-lg transition-colors font-mono active:scale-95"
                  >
                    "{p}"
                  </button>
                ))}
              </div>
            </div>

          </div>

          <div className="glass-card p-4 sm:p-5 rounded-2xl space-y-2 sm:space-y-3 hidden sm:block">
            <h4 className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 uppercase font-mono">
              <HeartHandshake className="w-4 h-4 text-indigo-400" />
              Why this beats passive apps
            </h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Passive alarm apps allow you to snooze. WireUp breaks complex tasks into tiny subtasks and integrates them directly into your daily schedules. 
            </p>
          </div>
        </div>

        {/* Right Column: Structure verification & subtask list (Span 2) */}
        <div className="lg:col-span-2 space-y-4">
          {showSuccess && (
            <div className="flex items-center gap-3 p-3.5 sm:p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs sm:text-sm rounded-xl animate-bounce shadow-sm">
              <CheckCircle className="w-5 h-5 shrink-0" />
              <div>
                <span className="font-bold block">Blueprint Integrated!</span>
                Your active task has been successfully saved to your cloud workspace and updated on your scheduler.
              </div>
            </div>
          )}

          <form onSubmit={handleConfirmSave} className="glass-panel p-4 sm:p-6 rounded-2xl space-y-4 sm:space-y-6">
            <h3 className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-indigo-400 font-mono flex items-center gap-1.5 border-b border-white/5 pb-3">
              <Shuffle className="w-4 h-4 shrink-0" />
              Adjust & Validate AI Parameter Extraction
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wide truncate">Parsed Task Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Task title (extracted or typed manually)"
                  className="w-full px-3.5 py-3 sm:px-4 sm:py-3 bg-slate-900 border border-white/5 rounded-xl text-[13px] sm:text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wide truncate">Calculated Deadline</label>
                <div className="relative">
                  <CalendarIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                  <input
                    type="date"
                    required
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-3 sm:pl-11 sm:pr-4 sm:py-3 bg-slate-900 border border-white/5 rounded-xl text-[13px] sm:text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wide truncate">Estimated Hours</label>
                <div className="relative">
                  <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                  <input
                    type="number"
                    required
                    min={1}
                    value={estimatedHours}
                    onChange={(e) => setEstimatedHours(parseInt(e.target.value) || 1)}
                    className="w-full pl-10 pr-3.5 py-3 sm:pl-11 sm:pr-4 sm:py-3 bg-slate-900 border border-white/5 rounded-xl text-[13px] sm:text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wide truncate">Difficulty Assessment</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full px-3.5 py-3 sm:px-4 sm:py-3 bg-slate-900 border border-white/5 rounded-xl text-[13px] sm:text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors min-h-[44px]"
                >
                  <option value="Low">Low difficulty (Quick wins)</option>
                  <option value="Medium">Medium difficulty (Standard cognitive work)</option>
                  <option value="High">High difficulty (Intense deep work focus)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wide truncate">Action Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-3.5 py-3 sm:px-4 sm:py-3 bg-slate-900 border border-white/5 rounded-xl text-[13px] sm:text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors min-h-[44px]"
                >
                  <option value="Low">Low priority</option>
                  <option value="Medium">Medium priority</option>
                  <option value="High">High priority</option>
                  <option value="Critical">Critical priority</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wide truncate">Derived Risk Level</label>
                <div className="flex gap-2">
                  <select
                    value={riskLevel}
                    onChange={(e) => setRiskLevel(e.target.value as any)}
                    className="flex-1 px-3.5 py-3 sm:px-4 sm:py-3 bg-slate-900 border border-white/5 rounded-xl text-[13px] sm:text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors min-h-[44px]"
                  >
                    <option value="Low">Low Risk</option>
                    <option value="Medium">Medium Risk</option>
                    <option value="High">High Risk</option>
                  </select>
                  <input
                    type="number"
                    max={100}
                    min={0}
                    value={riskScore}
                    onChange={(e) => setRiskScore(parseInt(e.target.value) || 0)}
                    className="w-20 sm:w-24 px-3 bg-slate-900 border border-white/5 rounded-xl text-[13px] sm:text-sm text-white text-center focus:outline-none focus:border-indigo-500 transition-colors min-h-[44px]"
                    placeholder="%"
                    title="Risk Percentage"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wide truncate">Recommended Daily Plan</label>
                <textarea
                  value={recommendedDailyPlan}
                  onChange={(e) => setRecommendedDailyPlan(e.target.value)}
                  placeholder="AI generated daily execution plan..."
                  rows={3}
                  className="w-full px-3.5 py-3 sm:px-4 sm:py-3 bg-slate-900 border border-white/5 rounded-xl text-[13px] sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none leading-relaxed"
                />
              </div>
            </div>

            {/* Subtasks Blueprint list */}
            <div className="space-y-3.5 border-t border-white/5 pt-4 sm:pt-5">
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide">
                Derived Action Blueprints (Subtask steps)
              </label>

              <div className="space-y-2 max-h-48 sm:max-h-56 overflow-y-auto pr-1">
                {subtasks.length === 0 && (
                  <p className="text-xs text-slate-500 italic py-2">No subtasks added yet.</p>
                )}
                {subtasks.map((sub, idx) => (
                  <div key={sub.id} className="flex items-center justify-between p-2.5 sm:p-3 bg-slate-950/50 border border-white/5 rounded-xl group/item">
                    <span className="text-xs sm:text-[13px] text-slate-300 font-medium truncate flex-1 min-w-0 pr-3">
                      <span className="text-indigo-400 font-bold font-mono mr-2">{idx + 1}.</span>
                      {sub.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(sub.id)}
                      className="text-[10px] sm:text-xs text-rose-500 hover:text-rose-400 font-bold px-2 py-1 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg transition-colors active:scale-95 shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              {/* Subtask adder row */}
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSubtask();
                    }
                  }}
                  placeholder="Specify custom actionable sub-step"
                  className="flex-1 px-3.5 py-3 sm:px-4 sm:py-2.5 bg-slate-900 border border-white/5 rounded-xl text-[13px] sm:text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors min-h-[44px]"
                />
                <button
                  type="button"
                  onClick={handleAddSubtask}
                  className="px-4 py-3 sm:p-3 bg-slate-800 hover:bg-slate-700 text-indigo-400 hover:text-indigo-300 rounded-xl transition-colors cursor-pointer active:scale-95 flex items-center justify-center shrink-0"
                >
                  <Plus className="w-5 h-5 sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!title}
              className="w-full py-3.5 sm:py-3 mt-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 active:scale-[0.98]"
            >
              <Plus className="w-5 h-5" />
              <span>Confirm and Commit Blueprint</span>
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
