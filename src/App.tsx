import React, { useState, useEffect } from "react";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  writeBatch,
  updateDoc
} from "firebase/firestore";
import { auth, db } from "./lib/firebase";
import { Task, Schedule, Habit, NotificationAlert } from "./types";

// View Imports
import AuthView from "./components/AuthView";
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import AddTaskView from "./components/AddTaskView";
import AIPlannerView from "./components/AIPlannerView";
import CalendarView from "./components/CalendarView";
import AnalyticsView from "./components/AnalyticsView";
import AIChatView from "./components/AIChatView";
import FocusModeView from "./components/FocusModeView";

// High-fidelity preloads for onboarding
const sampleTasks = (userId: string): Task[] => [
  {
    id: "sample_t1",
    userId,
    title: "Design UX Portfolio website landing page",
    deadline: "2026-06-25",
    estimatedHours: 6,
    completedHours: 0,
    difficulty: "Medium",
    priority: "High",
    status: "In Progress",
    riskPercentage: 55,
    riskLevel: "Medium",
    createdAt: new Date().toISOString(),
    subtasks: [
      { id: "sub1_1", title: "Sketch layouts & frame typography selection", completed: true },
      { id: "sub1_2", title: "Develop dark glowing CSS variables in index.css", completed: false },
      { id: "sub1_3", title: "Export SVG icons from Lucide kit", completed: false },
      { id: "sub1_4", title: "Establish responsive flex rows", completed: false }
    ]
  },
  {
    id: "sample_t2",
    userId,
    title: "Solve complex Dynamic Programming questions (DSA)",
    deadline: "2026-06-23",
    estimatedHours: 4,
    completedHours: 0,
    difficulty: "High",
    priority: "Critical",
    status: "Pending",
    riskPercentage: 82,
    riskLevel: "High",
    createdAt: new Date().toISOString(),
    subtasks: [
      { id: "sub2_1", title: "Review Knapsack recursive structures", completed: false },
      { id: "sub2_2", title: "Master Floyd-Warshall DP caching matrices", completed: false },
      { id: "sub2_3", title: "Run 5 complex test cases against edge constraints", completed: false }
    ]
  },
  {
    id: "sample_t3",
    userId,
    title: "Submit weekly academic logs and reports",
    deadline: "2026-06-29",
    estimatedHours: 2,
    completedHours: 2,
    difficulty: "Low",
    priority: "Low",
    status: "Completed",
    riskPercentage: 10,
    riskLevel: "Low",
    createdAt: new Date().toISOString(),
    subtasks: [
      { id: "sub3_1", title: "Download PDF reports", completed: true },
      { id: "sub3_2", title: "Submit layout to dashboard", completed: true }
    ]
  }
];

const sampleSchedules = (userId: string): Schedule[] => [
  {
    id: "sample_s1",
    userId,
    taskId: "sample_t1",
    taskTitle: "Design UX Portfolio website landing page",
    dayOfWeek: "Tuesday",
    timeLabel: "8:00 PM - 10:00 PM",
    durationMinutes: 120,
    completed: false
  },
  {
    id: "sample_s2",
    userId,
    taskId: "sample_t2",
    taskTitle: "Solve complex Dynamic Programming questions (DSA)",
    dayOfWeek: "Monday",
    timeLabel: "7:00 PM - 9:00 PM",
    durationMinutes: 120,
    completed: false
  },
  {
    id: "sample_s3",
    userId,
    taskId: "sample_t1",
    taskTitle: "UX Portfolio review sprint",
    dayOfWeek: "Wednesday",
    timeLabel: "6:00 PM - 7:30 PM",
    durationMinutes: 90,
    completed: false
  }
];

const sampleHabits = (userId: string): Habit[] => [
  {
    id: "sample_h1",
    userId,
    title: "Deep work focus for 30m block",
    streak: 6,
    completedToday: true
  },
  {
    id: "sample_h2",
    userId,
    title: "Review daily deadline risk score",
    streak: 12,
    completedToday: false
  },
  {
    id: "sample_h3",
    userId,
    title: "Zero social media during code hours",
    streak: 4,
    completedToday: true
  }
];

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState("dashboard");

  // Sync state pools
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  // Sync to database
  useEffect(() => {
    if (!currentUser) return;

    const fetchWorkspaceData = async () => {
      try {
        const uid = currentUser.uid;

        // Tasks
        const tSnap = await getDocs(collection(db, `users/${uid}/tasks`));
        let fetchedTasks: Task[] = [];
        tSnap.forEach(d => {
          fetchedTasks.push({ id: d.id, ...d.data() } as Task);
        });

        // Habits
        const hSnap = await getDocs(collection(db, `users/${uid}/habits`));
        let fetchedHabits: Habit[] = [];
        hSnap.forEach(d => {
          fetchedHabits.push({ id: d.id, ...d.data() } as Habit);
        });

        // Schedules
        const sSnap = await getDocs(collection(db, `users/${uid}/schedules`));
        let fetchedSchedules: Schedule[] = [];
        sSnap.forEach(d => {
          fetchedSchedules.push({ id: d.id, ...d.data() } as Schedule);
        });

        // Seed if first launch
        if (fetchedTasks.length === 0) {
          const starterTasks = sampleTasks(uid);
          const starterSchedules = sampleSchedules(uid);
          const starterHabits = sampleHabits(uid);

          const batch = writeBatch(db);
          starterTasks.forEach(t => batch.set(doc(db, `users/${uid}/tasks`, t.id), t));
          starterSchedules.forEach(s => batch.set(doc(db, `users/${uid}/schedules`, s.id), s));
          starterHabits.forEach(h => batch.set(doc(db, `users/${uid}/habits`, h.id), h));
          await batch.commit();

          setTasks(starterTasks);
          setSchedules(starterSchedules);
          setHabits(starterHabits);
        } else {
          setTasks(fetchedTasks);
          setSchedules(fetchedSchedules);
          setHabits(fetchedHabits);
        }

      } catch (err) {
        console.warn("Firestore access error, loading safe local mock Sandbox state:", err);
        setTasks(sampleTasks(currentUser.uid));
        setSchedules(sampleSchedules(currentUser.uid));
        setHabits(sampleHabits(currentUser.uid));
      }
    };

    fetchWorkspaceData();
  }, [currentUser]);

  // Removed suggestions load since DashboardView no longer uses it

  // Handle tasks created
  const handleSaveTask = async (taskData: Omit<Task, "id" | "userId" | "createdAt">) => {
    if (!currentUser) return;
    const uid = currentUser.uid;
    const newId = `task_${Math.random().toString(36).substring(5)}`;

    const newTask: Task = {
      id: newId,
      userId: uid,
      createdAt: new Date().toISOString(),
      ...taskData,
      completedHours: 0,
      riskPercentage: taskData.riskScore || 35
    };

    setTasks(prev => [newTask, ...prev]);

    try {
      await setDoc(doc(db, `users/${uid}/tasks`, newId), newTask);
    } catch (e) {
      console.error(e);
    }
  };

  // Toggle subtasks completion
  const handleToggleSubtask = async (taskId: string, subtaskId: string) => {
    if (!currentUser) return;
    const uid = currentUser.uid;

    const updated = tasks.map(t => {
      if (t.id === taskId) {
        const nextSubs = t.subtasks.map(s => s.id === subtaskId ? { ...s, completed: !s.completed } : s);
        const compCount = nextSubs.filter(s => s.completed).length;
        const total = nextSubs.length || 1;
        const pct = Math.round((compCount / total) * 100);
        const nextRisk = Math.max(10, 100 - pct);
        return {
          ...t,
          subtasks: nextSubs,
          riskPercentage: nextRisk,
          riskLevel: (nextRisk > 60 ? "High" : nextRisk > 35 ? "Medium" : "Low") as any
        };
      }
      return t;
    });

    setTasks(updated);

    try {
      const target = updated.find(t => t.id === taskId);
      if (target) {
        await updateDoc(doc(db, `users/${uid}/tasks`, taskId), {
          subtasks: target.subtasks,
          riskPercentage: target.riskPercentage,
          riskLevel: target.riskLevel
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Update status
  const handleUpdateTaskStatus = async (taskId: string, status: "Pending" | "In Progress" | "Completed" | "Missed") => {
    if (!currentUser) return;
    const uid = currentUser.uid;

    const updated = tasks.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          status,
          riskPercentage: status === "Completed" ? 0 : t.riskPercentage
        };
      }
      return t;
    });

    setTasks(updated);

    try {
      await updateDoc(doc(db, `users/${uid}/tasks`, taskId), {
        status,
        riskPercentage: status === "Completed" ? 0 : 45
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Quick WireUp Task
  const handleQuickTaskCreated = async (task: any) => {
    if (!currentUser) return;
    const uid = currentUser.uid;
    const newId = `task_${Date.now()}`;
    const newTask: Task = {
      id: newId,
      userId: uid,
      createdAt: new Date().toISOString(),
      ...task
    };

    setTasks(prev => [newTask, ...prev]);

    try {
      await setDoc(doc(db, `users/${uid}/tasks`, newId), newTask);
    } catch (e) {
      console.error(e);
    }
  };

  // Generate deep work planning blocks
  const handleGenerateSchedule = async () => {
    if (!currentUser) return;
    setIsGeneratingPlan(true);

    try {
      const res = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks, habits })
      });
      const data = await res.json();

      if (data && Array.isArray(data)) {
        const uid = currentUser.uid;
        const newSchedules: Schedule[] = data.map((item: any, idx: number) => ({
          id: `sch_${idx}_${Date.now()}`,
          userId: uid,
          taskId: item.taskId || "general",
          taskTitle: item.taskTitle || "AI Deep Focus Session",
          dayOfWeek: item.dayOfWeek || "Monday",
          timeLabel: item.timeLabel || "7 PM - 9 PM",
          durationMinutes: item.durationMinutes || 120,
          completed: false
        }));

        setSchedules(newSchedules);

        // Save collections to Firestore
        const snapshot = await getDocs(collection(db, `users/${uid}/schedules`));
        const batch = writeBatch(db);
        snapshot.forEach(docSnap => batch.delete(docSnap.ref));
        await batch.commit();

        const insertBatch = writeBatch(db);
        newSchedules.forEach(s => insertBatch.set(doc(db, `users/${uid}/schedules`, s.id), s));
        await insertBatch.commit();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // Toggle scheduler slot completion
  const handleToggleScheduleCompletion = async (scheduleId: string) => {
    if (!currentUser) return;
    const uid = currentUser.uid;

    const updated = schedules.map(s => {
      if (s.id === scheduleId) {
        return { ...s, completed: !s.completed };
      }
      return s;
    });

    setSchedules(updated);

    try {
      const target = updated.find(s => s.id === scheduleId);
      if (target) {
        await updateDoc(doc(db, `users/${uid}/schedules`, scheduleId), {
          completed: target.completed
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRecoverSchedule = async () => {
    if (!currentUser) return;
    const uid = currentUser.uid;
    setIsGeneratingPlan(true);

    try {
      // 1. Identify all Missed tasks
      const missedTasks = tasks.filter(t => t.status === "Missed");
      if (missedTasks.length === 0) {
        alert("No missed tasks found to replan!");
        setIsGeneratingPlan(false);
        return;
      }

      // 2. Change them to Pending and push deadline forwards 2 days
      const updatedTasks = tasks.map(t => {
        if (t.status === "Missed") {
          const currentDeadline = new Date(t.deadline);
          currentDeadline.setDate(currentDeadline.getDate() + 2);
          return {
            ...t,
            status: "Pending" as const,
            deadline: currentDeadline.toISOString(),
            riskPercentage: 60, // Reset to medium/high risk
            riskLevel: "Medium" as const
          };
        }
        return t;
      });

      setTasks(updatedTasks);
      
      // Update in db
      const batch = writeBatch(db);
      updatedTasks.filter(t => t.status === "Pending" /* the updated ones */).forEach(t => {
         batch.update(doc(db, `users/${uid}/tasks`, t.id), {
           status: t.status,
           deadline: t.deadline,
           riskPercentage: 60,
           riskLevel: "Medium"
         });
      });
      await batch.commit();

      // 3. Regnerate schedule
      await handleGenerateSchedule();

    } catch (error) {
      console.error("Recover schedule failure:", error);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // Completing Pomodoro sessions updates stats
  const handleCompleteSession = async (taskId: string, durationMinutes: number) => {
    if (!currentUser) return;
    const uid = currentUser.uid;

    // Trigger positive habit toggle
    const updatedHabits = habits.map(h => {
      if (h.title.toLowerCase().includes("deep work")) {
        return { ...h, completedToday: true, streak: h.streak + 1 };
      }
      return h;
    });
    setHabits(updatedHabits);

    // If attached to a task, increment completed hours and adjust risk percentage!
    if (taskId && taskId !== "general") {
      const updatedTasks = tasks.map(t => {
        if (t.id === taskId) {
          const prevCompleted = t.completedHours || 0;
          const targetHours = t.estimatedHours || 4;
          const nextHours = prevCompleted + Math.round((durationMinutes / 60) * 10) / 10;
          const pct = Math.min(100, Math.round((nextHours / targetHours) * 100));
          const nextRiskPercent = Math.max(10, 100 - pct);

          return {
            ...t,
            completedHours: nextHours,
            riskPercentage: nextRiskPercent,
            riskLevel: (nextRiskPercent > 60 ? "High" : nextRiskPercent > 35 ? "Medium" : "Low") as any,
            status: pct >= 100 ? ("Completed" as const) : t.status
          };
        }
        return t;
      });

      setTasks(updatedTasks);

      // Save to Firebase
      try {
        const target = updatedTasks.find(t => t.id === taskId);
        if (target) {
          await updateDoc(doc(db, `users/${uid}/tasks`, taskId), {
            completedHours: target.completedHours,
            riskPercentage: target.riskPercentage,
            riskLevel: target.riskLevel,
            status: target.status
          });
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setCurrentUser(null);
  };

  const renderTabContent = () => {
    switch (currentTab) {
      case "dashboard":
        return (
          <DashboardView 
            tasks={tasks}
            schedules={schedules}
            habits={habits}
            onToggleSubtask={handleToggleSubtask}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onQuickTaskCreated={handleQuickTaskCreated}
            onActiveFocusTab={() => setCurrentTab("focus")}
          />
        );
      case "add-task":
        return <AddTaskView onSaveTask={handleSaveTask} />;
      case "planner":
        return (
          <AIPlannerView 
            tasks={tasks}
            habits={habits}
            schedules={schedules}
            onGenerateSchedule={handleGenerateSchedule}
            onToggleScheduleSlot={handleToggleScheduleCompletion}
            onRecoverSchedule={handleRecoverSchedule}
            isGeneratingPlan={isGeneratingPlan}
          />
        );
      case "calendar":
        return <CalendarView tasks={tasks} schedules={schedules} />;
      case "analytics":
        return <AnalyticsView tasks={tasks} habits={habits} />;
      case "chat":
        return <AIChatView tasks={tasks} habits={habits} />;
      case "focus":
        return <FocusModeView tasks={tasks} onCompleteSession={handleCompleteSession} />;
      default:
        return <p>Active tab unspecified.</p>;
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-mono tracking-wider">Syncing WireUp Database Workspace...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <AuthView onSuccess={(user) => setCurrentUser(user)} />;
  }

  return (
    <div className="h-full bg-[#030712] text-gray-100 flex font-sans w-full overflow-hidden">
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        userEmail={currentUser.email || "Sandbox User"}
        onSignOut={handleSignOut}
      />
      <main className="flex-1 h-full min-w-0 md:ml-[90px] p-4 pt-20 md:pt-8 pb-24 md:pb-8 overflow-y-auto overflow-x-hidden">
        <div className="w-full h-full max-w-full">
          {renderTabContent()}
        </div>
      </main>
    </div>
  );
}
