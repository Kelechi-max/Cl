/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  Battery, 
  Signal, 
  Calendar, 
  CheckSquare, 
  User, 
  Clock, 
  Settings2,
  Trash2,
  RotateCcw,
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PhoneContainerProps {
  children: React.ReactNode;
  activeTab: 'calendar-split' | 'calendar-grid' | 'calendar-day' | 'tasks';
  setActiveTab: (tab: 'calendar-split' | 'calendar-grid' | 'calendar-day' | 'tasks') => void;
  onClearAll: () => void;
  onRestoreDefaults: () => void;
  onOpenAddModal: () => void;
}

export default function PhoneContainer({
  children,
  activeTab,
  setActiveTab,
  onClearAll,
  onRestoreDefaults,
  onOpenAddModal,
}: PhoneContainerProps) {
  const [systemTime, setSystemTime] = useState('09:41');

  // Update dynamic clock in phone status bar
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      setSystemTime(`${String(hours).padStart(2, '0')}:${minutes} ${ampm}`);
    };

    updateClock();
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div id="app-viewport-wrapper" className="min-h-screen bg-slate-900 flex flex-col items-center justify-center py-4 px-2 sm:py-8 font-sans transition-all duration-300">
      
      {/* Top Banner Control Board to let users start clean */}
      <div id="control-board" className="w-full max-w-sm mb-4 bg-slate-800 border border-slate-700 rounded-xl p-3 text-slate-100 flex items-center justify-between shadow-lg text-xs">
        <div className="flex items-center gap-1.5 font-medium">
          <BookOpen className="w-4 h-4 text-sky-400" />
          <span>Android Blueprint Console</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            id="btn-clear-slate"
            onClick={onClearAll}
            className="flex items-center gap-1 py-1 px-2.5 bg-rose-950/40 hover:bg-rose-900/50 border border-rose-800 text-rose-300 rounded-lg transition-all font-medium cursor-pointer"
            title="Remove all prefilled content to add new items"
          >
            <Trash2 id="icon-trash" className="w-3.5 h-3.5" />
            <span>Clear Slate</span>
          </button>
          
          <button 
            id="btn-restore-defaults"
            onClick={onRestoreDefaults}
            className="flex items-center gap-1 py-1 px-2.5 bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-100 rounded-lg transition-all font-medium cursor-pointer"
            title="Restore original preset events and tasks"
          >
            <RotateCcw id="icon-restore" className="w-3.5 h-3.5" />
            <span>Restore Demo</span>
          </button>
        </div>
      </div>

      {/* Main phone body wrapper */}
      <div 
        id="phone-frame-container" 
        className="relative w-full max-w-[400px] h-[780px] bg-white text-slate-800 rounded-[48px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.7)] border-[12px] border-slate-950 flex flex-col overflow-hidden"
      >
        {/* Phone Notch/Speaker */}
        <div id="phone-notch" className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-[26px] bg-slate-950 rounded-b-2xl z-50 flex items-center justify-center">
          <div className="w-12 h-1 bg-slate-800 rounded-full mb-1"></div>
        </div>

        {/* Status Bar */}
        <div id="phone-status-bar" className="h-[36px] bg-slate-100 px-6 pt-2 flex justify-between items-center text-[11px] font-semibold text-slate-700 select-none z-40">
          <div className="flex items-center gap-1">
            <span id="system-time">{systemTime}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Signal className="w-3 h-3 text-slate-700" />
            <span className="text-[10px]">5G</span>
            <Wifi className="w-3 h-3 text-slate-700" />
            <Battery className="w-3.5 h-3.5 text-slate-700 rotate-90 scale-90 translate-y-[-1px]" />
          </div>
        </div>

        {/* Interactive Screen viewport */}
        <div id="phone-screen-content" className="flex-1 overflow-hidden relative flex flex-col bg-slate-50">
          {children}
        </div>

        {/* Android / iOS Standard Bottom Action Bar */}
        <div id="phone-nav-bar" className="h-[64px] bg-white border-t border-slate-100 px-4 flex justify-around items-center relative z-40">
          <button 
            id="nav-tab-calendar-split"
            onClick={() => setActiveTab('calendar-split')}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
              activeTab === 'calendar-split' || activeTab === 'calendar-grid' ? 'text-blue-600 scale-105' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Calendar className="w-5 h-5 mb-0.5" />
            <span className="text-[9px] font-semibold">Month</span>
          </button>

          <button 
            id="nav-tab-calendar-day"
            onClick={() => setActiveTab('calendar-day')}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
              activeTab === 'calendar-day' ? 'text-blue-600 scale-105' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Clock className="w-5 h-5 mb-0.5" />
            <span className="text-[9px] font-semibold">Schedule</span>
          </button>

          {/* Central Android Accent FAB centered floating above bar */}
          <div id="fab-center-container" className="relative w-14 h-14 -translate-y-4 flex items-center justify-center">
            <motion.button 
              id="btn-fab-open"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onOpenAddModal}
              className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/40 hover:bg-blue-700 transition-colors focus:outline-none cursor-pointer"
            >
              <span className="text-2xl font-light leading-none">+</span>
            </motion.button>
          </div>

          <button 
            id="nav-tab-tasks"
            onClick={() => setActiveTab('tasks')}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
              activeTab === 'tasks' ? 'text-blue-600 scale-105' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <CheckSquare className="w-5 h-5 mb-0.5" />
            <span className="text-[9px] font-semibold">Tasks</span>
          </button>

          <button 
            id="nav-tab-info"
            onClick={() => setActiveTab('calendar-grid')} // Grid View Toggle Shortcut
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
              activeTab === 'calendar-grid' ? 'text-blue-600 scale-105' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Settings2 className="w-5 h-5 mb-0.5" />
            <span className="text-[9px] font-semibold">Grid View</span>
          </button>
        </div>

        {/* Android bottom system control indicator keys (Back / Home / Overview) */}
        <div id="phone-system-back-home" className="h-[22px] bg-white flex justify-center items-center pb-2 z-40 select-none">
          {/* iOS home swipe bar or standard Android Home capsule */}
          <div className="w-28 h-1 bg-slate-300 rounded-full"></div>
        </div>
      </div>

      {/* Frame Helper Info labels below */}
      <p id="helper-legend" className="text-slate-500 text-xs mt-3 text-center max-w-sm px-4">
        Interactive Mobile Blueprint emulation. Switch between <strong>Month</strong> grid views, daily <strong>Schedule</strong> timelines, and nested <strong>Tasks</strong> checklists dynamically.
      </p>
    </div>
  );
}
