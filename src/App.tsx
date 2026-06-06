/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import PhoneContainer from './components/PhoneContainer';
import CalendarView from './components/CalendarView';
import TasksView from './components/TasksView';
import EventDialog from './components/EventDialog';
import { initialEvents, initialTasks, initialLists } from './data';
import { CalendarEvent, TaskItem, TaskList } from './types';
import { Sparkles, Info } from 'lucide-react';

const STORAGE_KEYS = {
  EVENTS: 'android_calendar_events_v1',
  TASKS: 'android_calendar_tasks_v1',
  LISTS: 'android_calendar_lists_v1',
  TAB: 'android_calendar_tab_v1'
};

export default function App() {
  // Navigation active state: 'calendar-split' | 'calendar-grid' | 'calendar-day' | 'tasks'
  const [activeTab, setActiveTab] = useState<'calendar-split' | 'calendar-grid' | 'calendar-day' | 'tasks'>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TAB);
    return (saved as any) || 'calendar-split';
  });

  // Selected Date state
  const [selectedDate, setSelectedDate] = useState('2026-06-06'); // Current Mock Default Date

  // Primary Database collections
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [lists, setLists] = useState<TaskList[]>([]);

  // Dialog & Modal Triggers
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingEvent, setViewingEvent] = useState<CalendarEvent | null>(null);
  
  // Notification alert status
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  // Initialize data on load
  useEffect(() => {
    const rawEvents = localStorage.getItem(STORAGE_KEYS.EVENTS);
    const rawTasks = localStorage.getItem(STORAGE_KEYS.TASKS);
    const rawLists = localStorage.getItem(STORAGE_KEYS.LISTS);

    if (rawEvents && rawTasks && rawLists) {
      setEvents(JSON.parse(rawEvents));
      setTasks(JSON.parse(rawTasks));
      setLists(JSON.parse(rawLists));
    } else {
      // Load starter template initially
      setEvents(initialEvents);
      setTasks(initialTasks);
      setLists(initialLists);
    }
  }, []);

  // Save changes to localStorage on mutations
  useEffect(() => {
    if (events.length > 0 || tasks.length > 0 || lists.length > 0) {
      localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
      localStorage.setItem(STORAGE_KEYS.LISTS, JSON.stringify(lists));
    }
  }, [events, tasks, lists]);

  // Keep track of active tabs
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TAB, activeTab);
  }, [activeTab]);

  // Dynamic animated favicon that updates with selectedDate and ticks continuously
  useEffect(() => {
    let tick = 0;
    let frameId: number;

    const MONTH_NAMES = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const parts = selectedDate.split('-');
    const monthIndex = parseInt(parts[1], 10) - 1;
    const monthStr = MONTH_NAMES[monthIndex] || 'JUN';
    const dayStr = parts[2] || '06';

    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    const updateFavicon = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, 64, 64);

      // Rotating color hue
      const hue = (tick * 1.5) % 360;

      // Card body background with slight rounded shape
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      if ((ctx as any).roundRect) {
        (ctx as any).roundRect(4, 4, 56, 56, 12);
      } else {
        ctx.rect(4, 4, 56, 56);
      }
      ctx.fill();

      // Draw top header band with rotating hue
      ctx.fillStyle = `hsl(${hue}, 85%, 45%)`;
      ctx.beginPath();
      if ((ctx as any).roundRect) {
        (ctx as any).roundRect(4, 4, 56, 20, [12, 12, 0, 0]);
      } else {
        ctx.rect(4, 4, 56, 20);
      }
      ctx.fill();

      // Month text inside header
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 9px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(monthStr, 32, 14);

      // Day text inside body with scale loop
      ctx.fillStyle = '#0f172a'; // slate-900
      const pulseScale = 1 + Math.sin(tick * 0.08) * 0.05;
      const fontSize = Math.round(26 * pulseScale);
      ctx.font = `bold ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.fillText(dayStr, 32, 44);

      // Little dynamic ticking dot representing the live sync status
      ctx.fillStyle = `hsl(${(hue + 180) % 360}, 90%, 55%)`;
      ctx.beginPath();
      ctx.arc(52, 52, 4, 0, Math.PI * 2);
      ctx.fill();

      // Inject / update head link
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.getElementsByTagName('head')[0].appendChild(link);
      }
      link.href = canvas.toDataURL('image/x-icon');
    };

    const loop = () => {
      tick += 1;
      updateFavicon();
      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [selectedDate]);

  // Trigger brief floating notifications
  const triggerNotification = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3200);
  };

  // Completely wipe slate to start fresh! ("remove content to fill new")
  const handleClearAll = () => {
    setEvents([]);
    setTasks([]);
    // Reset lists categories back to inbox clean preset, counts zeroed out
    const clearedLists = initialLists.map(l => ({ ...l, count: 0 }));
    setLists(clearedLists);
    
    // Wipe local cache
    localStorage.removeItem(STORAGE_KEYS.EVENTS);
    localStorage.removeItem(STORAGE_KEYS.TASKS);
    localStorage.setItem(STORAGE_KEYS.LISTS, JSON.stringify(clearedLists));
    
    triggerNotification('Cleared slate completely! Ready for new schedules.', 'info');
  };

  // Restore the original demo template
  const handleRestoreDefaults = () => {
    setEvents(initialEvents);
    setTasks(initialTasks);
    setLists(initialLists);
    
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(initialEvents));
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(initialTasks));
    localStorage.setItem(STORAGE_KEYS.LISTS, JSON.stringify(initialLists));
    
    triggerNotification('Restored original demo schedule! Try switching views.', 'success');
  };

  // Adding events
  const handleSaveNewEvent = (newEventSpec: Omit<CalendarEvent, 'id'>) => {
    const freshEvent: CalendarEvent = {
      ...newEventSpec,
      id: `event-${Date.now()}`
    };
    setEvents(prev => [...prev, freshEvent]);
    triggerNotification(`Created event: "${freshEvent.title}"`);
  };

  // Adding tasks
  const handleSaveNewTask = (newTaskSpec: Omit<TaskItem, 'id' | 'completed'>) => {
    const freshTask: TaskItem = {
      ...newTaskSpec,
      id: `task-${Date.now()}`,
      completed: false
    };
    setTasks(prev => [...prev, freshTask]);
    triggerNotification(`Created task checklist: "${freshTask.title}"`);
  };

  // Deleting individual events
  const handleDeleteEvent = (id: string) => {
    const matched = events.find(e => e.id === id);
    setEvents(prev => prev.filter(e => e.id !== id));
    if (matched) {
      triggerNotification(`Removed calendar event: "${matched.title}"`, 'info');
    }
  };

  return (
    <div id="full-app-root">
      
      {/* Toast Notification HUD */}
      {notification && (
        <div 
          id="toast-notification-hud"
          className="fixed top-4 right-4 z-50 bg-slate-900 border border-slate-700/60 shadow-2xl px-4 py-3 rounded-2xl flex items-center gap-2.5 max-w-xs animate-slide-in select-none text-xs"
        >
          <div className="w-6 h-6 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="text-slate-100 font-semibold leading-relaxed shrink pr-1">
            {notification.message}
          </span>
        </div>
      )}

      {/* Main emulated phone chassis */}
      <PhoneContainer
        activeTab={activeTab === 'calendar-grid' ? 'calendar-grid' : activeTab}
        setActiveTab={(tab) => {
          // If toggled from monthly, resolve active view state
          setActiveTab(tab);
        }}
        onClearAll={handleClearAll}
        onRestoreDefaults={handleRestoreDefaults}
        onOpenAddModal={() => {
          setViewingEvent(null);
          setIsAddModalOpen(true);
        }}
      >
        
        {/* Core Layout Controller */}
        {activeTab === 'tasks' ? (
          <TasksView
            tasks={tasks}
            lists={lists}
            setTasks={setTasks}
            setLists={setLists}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />
        ) : (
          <CalendarView
            events={events}
            activeView={
              activeTab === 'calendar-day' 
                ? 'calendar-day' 
                : activeTab === 'calendar-grid' 
                ? 'calendar-grid' 
                : 'calendar-split'
            }
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            onEventDetails={(event) => {
              setViewingEvent(event);
              setIsAddModalOpen(true);
            }}
          />
        )}

        {/* Global Creator & Viewer Slip-dialog Drawerheet */}
        <EventDialog
          isOpen={isAddModalOpen}
          onClose={() => {
            setIsAddModalOpen(false);
            setViewingEvent(null);
          }}
          lists={lists}
          selectedDate={selectedDate}
          selectedEvent={viewingEvent}
          onSaveEvent={handleSaveNewEvent}
          onSaveTask={handleSaveNewTask}
          onDeleteEvent={handleDeleteEvent}
        />

      </PhoneContainer>

    </div>
  );
}
