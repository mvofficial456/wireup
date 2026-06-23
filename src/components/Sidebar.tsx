import React, { useState, useEffect } from "react";
import { 
  BarChart3, 
  Calendar, 
  CheckSquare, 
  LayoutDashboard, 
  LogOut, 
  Sparkles,
  Zap,
  Menu,
  X,
  Bell,
  Settings,
  Compass,
  User
} from "lucide-react";

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  userEmail: string | null;
  onSignOut: () => void;
}

export default function Sidebar({ currentTab, setCurrentTab, userEmail, onSignOut }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Close sidebar on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  const menuItems = [
    { id: "dashboard", name: "Dashboard", icon: LayoutDashboard },
    { id: "add-task", name: "Tasks", icon: CheckSquare },
    { id: "calendar", name: "Calendar", icon: Calendar },
    { id: "analytics", name: "Analytics", icon: BarChart3 },
    { id: "chat", name: "AI Assistant", icon: Sparkles },
    { id: "habits", name: "Habits", icon: Compass },
    { id: "focus", name: "Focus Mode", icon: Zap },
    { id: "notifications", name: "Notifications", icon: Bell },
    { id: "settings", name: "Settings", icon: Settings },
  ];

  const handleTabClick = (id: string) => {
    setCurrentTab(id);
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Hamburger Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className="md:hidden fixed top-4 left-4 z-40 p-2.5 bg-slate-900 border border-white/10 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-lg active:scale-95"
        aria-label="Open navigation menu"
        aria-expanded={isOpen}
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar Container */}
      <aside 
        className={`fixed left-0 top-0 bottom-0 z-50 flex flex-col bg-slate-950 md:bg-slate-950/70 md:backdrop-blur-3xl border-r border-white/5 transition-[width,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-2xl md:shadow-none group ${
          isOpen ? 'translate-x-0 w-[260px]' : '-translate-x-full md:translate-x-0 w-[260px] md:w-[90px] md:hover:w-[220px]'
        }`}
        aria-label="Sidebar navigation"
      >
        {/* Mobile Close Button */}
        <button 
          onClick={() => setIsOpen(false)} 
          className="md:hidden absolute top-5 right-4 text-slate-400 hover:text-white p-2 hover:bg-white/5 rounded-lg transition-colors active:scale-95"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header */}
        <div className="flex items-center md:justify-center group-hover:md:justify-start gap-3 px-5 md:px-0 group-hover:md:px-5 md:w-[90px] group-hover:md:w-full py-6 shrink-0 transition-all duration-300">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-[0_0_15px_rgba(99,102,241,0.4)] shrink-0 md:mx-auto group-hover:md:mx-0 transition-all duration-300">
            <Zap className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div className="min-w-0 md:opacity-0 md:-translate-x-2 group-hover:md:opacity-100 group-hover:md:translate-x-0 transition-all duration-300 absolute left-[68px] md:left-[60px] group-hover:md:left-[68px] md:pointer-events-none group-hover:md:pointer-events-auto">
            <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5 font-sans whitespace-nowrap">
              WireUp
            </span>
          </div>
        </div>

        {/* Menu Items */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-none py-2 px-3 md:px-0 group-hover:md:px-3 flex flex-col gap-1.5 md:items-center group-hover:md:items-stretch transition-all duration-300">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`group/btn relative flex items-center p-3 w-full md:w-[50px] md:h-[50px] group-hover:md:w-full group-hover:md:h-auto rounded-[14px] md:rounded-2xl group-hover:md:rounded-[14px] outline-none transition-all duration-300 ease-out flex-shrink-0 active:scale-95 ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-500/20 to-purple-500/10 shadow-[0_0_20px_rgba(99,102,241,0.15)] group-hover:md:shadow-[0_0_20px_rgba(99,102,241,0.15)]"
                    : "hover:bg-white/[0.04] text-slate-400 hover:text-slate-200"
                }`}
              >
                {/* Active Indicator Line (On Mobile / Hover Desktop) */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-400 rounded-r-full shadow-[0_0_10px_rgba(99,102,241,0.8)] opacity-100 md:opacity-0 group-hover:md:opacity-100 transition-opacity duration-300" />
                )}
                
                <div className={`flex items-center justify-center w-6 h-6 shrink-0 transition-transform duration-300 md:mx-auto group-hover:md:mx-0 ${isActive ? "text-indigo-400 scale-110" : "text-slate-500 group-hover:text-slate-300 group-hover/btn:scale-110"}`}>
                  <Icon className="w-5 h-5" />
                </div>
                
                <span className={`ml-4 text-[15px] font-medium whitespace-nowrap transition-all duration-300 md:opacity-0 md:-translate-x-2 group-hover:md:opacity-100 group-hover:md:translate-x-0 md:absolute md:left-14 group-hover:md:static group-hover:md:translate-x-0 md:pointer-events-none group-hover:md:pointer-events-auto ${isActive ? "text-indigo-100 font-semibold" : ""}`}>
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* User Session Info / Footer */}
        <div className="mt-auto px-3 py-4 md:px-0 group-hover:md:px-3 border-t border-white/[0.03] bg-gradient-to-t from-slate-950 w-full transition-all duration-300 overflow-hidden">
          {userEmail ? (
            <div className="flex items-center justify-between w-full md:flex-col group-hover:md:flex-row group-hover:md:justify-between transition-all duration-300">
              <div className="flex items-center gap-3 md:w-12 md:justify-center group-hover:md:w-auto overflow-hidden">
                <div className="w-10 h-10 md:w-10 md:h-10 shrink-0 bg-slate-800 rounded-[14px] flex items-center justify-center border border-white/5 shadow-inner">
                  <User className="w-5 h-5 text-indigo-300" />
                </div>
                <div className="min-w-0 md:opacity-0 md:hidden group-hover:md:flex group-hover:md:opacity-100 flex-col transition-all duration-300 w-full pr-2">
                  <span className="text-[13px] font-semibold text-white truncate break-all">
                    {userEmail.split('@')[0]}
                  </span>
                  <span className="text-[10px] text-slate-500 truncate font-mono uppercase tracking-wider">
                     Pro Plan
                  </span>
                </div>
              </div>
              <button
                onClick={onSignOut}
                className="p-2.5 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors active:scale-95 md:opacity-0 md:hidden group-hover:md:block group-hover:md:opacity-100 shrink-0"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="w-full flex items-center justify-center md:justify-center group-hover:md:justify-start">
              <div className="flex items-center justify-center w-10 h-10 rounded-[14px] bg-white/5 border border-white/5 md:mx-auto group-hover:md:mx-0 shrink-0">
                <User className="w-5 h-5 text-slate-400" />
              </div>
              <div className="md:w-0 md:opacity-0 group-hover:md:w-auto group-hover:md:opacity-100 md:overflow-hidden group-hover:md:overflow-visible transition-all duration-300 ml-3 whitespace-nowrap">
                <p className="text-[13px] text-slate-300 font-medium">Guest Mode</p>
                <p className="text-[10px] text-slate-500 font-mono tracking-wider">UNREGISTERED</p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
