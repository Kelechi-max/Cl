/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { CalendarEvent } from '../types';
import { COLOR_MAP } from '../data';
import { Menu, ChevronDown, Check, Globe, MapPin, AlignLeft, Calendar as CalendarIcon, Grid, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CalendarViewProps {
  events: CalendarEvent[];
  activeView: 'calendar-split' | 'calendar-grid' | 'calendar-day';
  selectedDate: string; // YYYY-MM-DD
  setSelectedDate: (date: string) => void;
  onOpenAddModal: () => void;
  onEventDetails: (event: CalendarEvent) => void;
}

// Preset Months for navigation
const MONTHS_LIST = [
  { value: '01', name: 'January' },
  { value: '02', name: 'February' },
  { value: '03', name: 'March' },
  { value: '04', name: 'April' },
  { value: '05', name: 'May' },
  { value: '06', name: 'June' },
  { value: '07', name: 'July' },
  { value: '08', name: 'August' },
  { value: '09', name: 'September' },
  { value: '10', name: 'October' },
  { value: '11', name: 'November' },
  { value: '12', name: 'December' },
];

export default function CalendarView({
  events,
  activeView,
  selectedDate,
  setSelectedDate,
  onOpenAddModal,
  onEventDetails,
}: CalendarViewProps) {
  // Parse year and month from selected date
  const [currentYear, setCurrentYear] = useState('2026');
  const [currentMonth, setCurrentMonth] = useState('06'); // Default June
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Generate calendar days for Grid or Split views (Monday first as in screenshots!)
  const calendarGridDays = useMemo(() => {
    const yearNum = parseInt(currentYear);
    const monthNum = parseInt(currentMonth) - 1; // 0-indexed month
    
    // Day of week of the 1st of the month (0=Sunday, 1=Monday, ..., 6=Saturday)
    const firstDayDate = new Date(yearNum, monthNum, 1);
    let firstDayOfWeek = firstDayDate.getDay(); 
    // Shift Sunday (0) to end (7) to make it Monday-first: 1=M, ... 6=Sat, 7=Sun
    if (firstDayOfWeek === 0) firstDayOfWeek = 7;
    
    const daysInMonth = new Date(yearNum, monthNum + 1, 0).getDate();
    
    // Days in previous month to fill the start
    const prevMonthDays = new Date(yearNum, monthNum, 0).getDate();
    
    const items = [];

    // Prior Month days padding
    for (let i = firstDayOfWeek - 1; i > 0; i--) {
      const prevDay = prevMonthDays - i + 1;
      const prevMonthStr = String(monthNum === 0 ? 12 : monthNum).padStart(2, '0');
      const prevYearStr = String(monthNum === 0 ? yearNum - 1 : yearNum);
      items.push({
        day: prevDay,
        isPadding: true,
        dateString: `${prevYearStr}-${prevMonthStr}-${String(prevDay).padStart(2, '0')}`
      });
    }

    // Current Month days
    for (let d = 1; d <= daysInMonth; d++) {
      const dayStr = String(d).padStart(2, '0');
      items.push({
        day: d,
        isPadding: false,
        dateString: `${currentYear}-${currentMonth}-${dayStr}`
      });
    }

    // Remaining empty grid slots to complete standard 42-day calendar block (6 rows)
    const totalSlots = 35; // or can grow to 42 representation
    const totalCurrentSlots = items.length;
    const remainingSlotsNeeded = totalCurrentSlots > 35 ? 42 : 35;
    const nextMonthPadding = remainingSlotsNeeded - totalCurrentSlots;
    
    const nextMonthNum = monthNum + 2 > 12 ? 1 : monthNum + 2;
    const nextYearStr = monthNum + 2 > 12 ? String(yearNum + 1) : String(yearNum);
    const nextMonthStr = String(nextMonthNum).padStart(2, '0');

    for (let n = 1; n <= nextMonthPadding; n++) {
      items.push({
        day: n,
        isPadding: true,
        dateString: `${nextYearStr}-${nextMonthStr}-${String(n).padStart(2, '0')}`
      });
    }

    return items;
  }, [currentYear, currentMonth]);

  // Map of events by date
  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    events.forEach(e => {
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    });
    return map;
  }, [events]);

  // Current select date details
  const currentSelectedDayDetail = useMemo(() => {
    const d = new Date(selectedDate);
    const weekday = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
    const dayNum = d.getDate();
    return { weekday, dayNum };
  }, [selectedDate]);

  // Filtered events for the selected day in Split view
  const selectedDayEvents = useMemo(() => {
    return eventsByDate[selectedDate] || [];
  }, [eventsByDate, selectedDate]);

  // For the vertical timeline view, mock hour items
  const hourSlots = [
    { label: '7:15 AM', timeStr: '07:15', title: 'Prep and arrive', duration: '45m', color: 'green', desc: 'Bring standard materials.' },
    { label: '8:00 AM', timeStr: '08:00', title: 'Family time / Sync', duration: '3h', color: 'green', desc: 'Home and morning connection call.' },
    { label: '11:00 AM', timeStr: '11:00', title: 'Ride bike and shower', duration: '1h', color: 'cyan', desc: 'Active outdoors cardio.' },
    { label: '12:00 PM', timeStr: '12:00', title: 'Lunch / Mid-day Break', duration: '1h', color: 'green', desc: 'Nutritional rehydrate block.' },
    { label: '1:00 PM', timeStr: '13:00', title: 'Calendar app rewrite research', duration: '2.5h', color: 'blue', desc: 'Review layout specifications and core states.' },
    { label: '3:30 PM', timeStr: '15:30', title: 'Run errands & Mailbox keys', duration: '1.5h', color: 'pink', desc: 'Pick up essential shipments.' },
    { label: '5:00 PM', timeStr: '17:00', title: 'Gym workout cycle', duration: '3h', color: 'green', desc: 'Focus on strength parameters.' }
  ];

  return (
    <div id="calendar-view-root" className="flex-1 flex flex-col h-full relative bg-white overflow-hidden">
      
      {/* Dynamic Slide-out Sidebar Option Menu */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div 
              id="sidebar-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 bg-black z-50 cursor-pointer"
            />
            <motion.div 
              id="sidebar-panel"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 20 }}
              className="absolute top-0 bottom-0 left-0 w-64 bg-slate-950 text-white p-6 z-50 shadow-2xl flex flex-col justify-between"
            >
              <div>
                <h3 className="text-sm font-semibold tracking-wider text-slate-400 mb-6 uppercase">Categories</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-slate-100 hover:text-white cursor-pointer py-1.5 px-2 rounded-lg hover:bg-slate-850">
                    <span className="w-3 h-3 rounded-full bg-sky-500"></span>
                    <span className="text-sm font-medium">Work</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-100 hover:text-white cursor-pointer py-1.5 px-2 rounded-lg hover:bg-slate-850">
                    <span className="w-3 h-3 rounded-full bg-fuchsia-500"></span>
                    <span className="text-sm font-medium">Personal</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-100 hover:text-white cursor-pointer py-1.5 px-2 rounded-lg hover:bg-slate-850">
                    <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                    <span className="text-sm font-medium">Urgent</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-100 hover:text-white cursor-pointer py-1.5 px-2 rounded-lg hover:bg-slate-850">
                    <span className="w-3 h-3 rounded-full bg-amber-600"></span>
                    <span className="text-sm font-medium">External</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4">
                <span className="text-[10px] text-slate-500 block">Emulation Mode active</span>
                <span className="text-xs text-slate-300 font-mono">June 2026 Grid</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Top Header Bar */}
      <div id="calendar-header-bar" className="h-[56px] px-4 border-b border-slate-100 bg-white flex items-center justify-between z-30 select-none">
        <div className="flex items-center gap-3">
          <button 
            id="btn-sidebar-toggle"
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer text-slate-600"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          {/* Month selector trigger */}
          <div className="relative">
            <button 
              id="btn-month-dropdown"
              onClick={() => setShowMonthDropdown(!showMonthDropdown)}
              className="flex items-center gap-1 font-semibold text-lg text-slate-800 cursor-pointer active:scale-95 transition-transform"
            >
              <span>{MONTHS_LIST.find(m => m.value === currentMonth)?.name}</span>
              <ChevronDown className="w-4 h-4 text-slate-500 translate-y-[1px]" />
            </button>

            {/* Dropdown popup */}
            <AnimatePresence>
              {showMonthDropdown && (
                <>
                  <div id="month-dropdown-overlay" className="fixed inset-0 z-40" onClick={() => setShowMonthDropdown(false)}></div>
                  <motion.div 
                    id="month-dropdown-menu"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="absolute left-0 mt-2 w-36 bg-white border border-slate-100 rounded-xl shadow-xl py-1.5 max-h-60 overflow-y-auto z-50 text-xs font-semibold text-slate-700"
                  >
                    {MONTHS_LIST.map((m) => (
                      <button
                        key={m.value}
                        id={`month-opt-${m.value}`}
                        onClick={() => {
                          setCurrentMonth(m.value);
                          const dayNum = selectedDate.split('-')[2];
                          setSelectedDate(`2026-${m.value}-${dayNum}`);
                          setShowMonthDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 cursor-pointer ${
                          currentMonth === m.value ? 'text-blue-600 bg-blue-50/50' : ''
                        }`}
                      >
                        <span>{m.name}</span>
                        {currentMonth === m.value && <Check className="w-3.5 h-3.5 text-blue-600" />}
                      </button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-1">
          <span className="text-[11px] bg-sky-50 text-sky-700 font-bold tracking-wider uppercase px-2.5 py-1 rounded-full flex items-center gap-1 border border-sky-100">
            <Globe className="w-3 h-3" />
            <span>2026</span>
          </span>
        </div>
      </div>

      {/* Weekdays Day Header strip (Starting Monday through Sunday) */}
      <div id="calendar-weekdays-header" className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-400 py-2 border-b border-slate-50 select-none">
        <span>M</span>
        <span>T</span>
        <span>W</span>
        <span>T</span>
        <span>F</span>
        <span>S</span>
        <span>S</span>
      </div>

      {/* --- RENDER SPLIT VIEW (Calendar Grid top + scrollable agenda below) --- */}
      {activeView === 'calendar-split' && (
        <div id="split-view-body" className="flex-1 flex flex-col min-h-0 bg-slate-50/50">
          
          {/* Calendar Grid Container (Compact 5 or 6 Row Block) */}
          <div id="split-calendar-grid" className="bg-white px-2 pb-3 pt-1 shadow-sm border-b border-indigo-50/20 grid grid-cols-7 gap-y-1.5 text-center select-none">
            {calendarGridDays.map((v, index) => {
              const isSelected = selectedDate === v.dateString;
              const isToday = v.dateString === '2026-06-06';
              const dayEvents = eventsByDate[v.dateString] || [];
              
              // Extract unique colors for dots
              const uniqueColors = Array.from(new Set(dayEvents.map(e => e.color))).slice(0, 4) as string[];

              return (
                <div 
                  key={index}
                  id={`grid-cell-${v.dateString}`}
                  onClick={() => setSelectedDate(v.dateString)}
                  className="flex flex-col items-center justify-between py-1 px-1 h-10 relative cursor-pointer group"
                >
                  {/* Select Highlight shape */}
                  <div 
                    id={`day-highlight-${v.dateString}`}
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold overflow-hidden transition-all duration-150 ${
                      isSelected 
                        ? 'bg-blue-600 text-white font-bold scale-110 shadow-md shadow-blue-500/20' 
                        : isToday 
                        ? 'ring-2 ring-blue-600 text-blue-600 font-bold' 
                        : v.isPadding 
                        ? 'text-slate-300' 
                        : 'text-slate-700 hover:bg-slate-100 group-active:scale-95'
                    }`}
                  >
                    <span>{v.day}</span>
                  </div>

                  {/* Day Indicator dots */}
                  <div className="flex justify-center gap-[3px] h-[5px] w-full mt-0.5 pointer-events-none">
                    {uniqueColors.map((color, cIdx) => (
                      <span 
                        key={cIdx} 
                        id={`dot-${v.dateString}-${color}-${cIdx}`}
                        className={`w-1 h-1 rounded-full ${COLOR_MAP[color]?.dot || 'bg-slate-400'}`} 
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Agenda Heading below Grid */}
          <div id="agenda-date-header" className="h-[44px] px-4 border-b border-slate-100 bg-white flex items-center justify-between text-xs font-bold text-slate-500 uppercase select-none shrink-0">
            <div id="agenda-date-label" className="flex items-center gap-1.5">
              <span className="text-blue-600 bg-blue-50 py-0.5 px-2 rounded-md font-extrabold">{currentSelectedDayDetail.weekday}</span>
              <span className="text-slate-700 font-black tracking-tight text-sm">{currentSelectedDayDetail.dayNum}</span>
            </div>
            <span className="text-[10px] text-slate-400 normal-case font-medium">
              {selectedDayEvents.length} {selectedDayEvents.length === 1 ? 'event' : 'events'}
            </span>
          </div>

          {/* Scrollable agenda layout */}
          <div id="agenda-scroll-container" className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0 bg-slate-50">
            {selectedDayEvents.length === 0 ? (
              <div id="agenda-empty-state" className="h-44 flex flex-col items-center justify-center text-center select-none py-10">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2">
                  <AlignLeft className="w-6 h-6" />
                </div>
                <p className="text-slate-700 font-semibold text-xs mb-0.5">Quiet Day Ahead</p>
                <p className="text-slate-400 text-[10px] max-w-[200px] leading-relaxed">No activities. Tap the plus button to append custom schedules.</p>
              </div>
            ) : (
              selectedDayEvents.map((e) => {
                const spec = COLOR_MAP[e.color] || COLOR_MAP.blue;
                return (
                  <motion.div
                    key={e.id}
                    id={`agenda-event-${e.id}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => onEventDetails(e)}
                    className={`p-3.5 rounded-2xl border-l-[6px] shadow-sm flex flex-col gap-1 cursor-pointer transition-all active:scale-98 ${spec.bg} ${spec.border}`}
                  >
                    <div className="flex items-start justify-between">
                      <h4 id={`agenda-event-title-${e.id}`} className="font-bold text-xs select-text text-slate-800 leading-snug pr-4">{e.title}</h4>
                      <span className="text-[9px] font-bold text-slate-400 tracking-wider bg-white/70 px-2 py-0.5 rounded-full uppercase shrink-0 border border-slate-100/50">
                        {e.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold tracking-wide">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{e.startTime} – {e.endTime}</span>
                      {e.location && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="truncate max-w-[120px]">{e.location}</span>
                        </>
                      )}
                    </div>

                    {e.notes && (
                      <p className="text-[10px] text-slate-500/90 leading-normal pr-2 mt-1 truncate border-t border-dashed border-slate-200/50 pt-1.5 select-text">
                        {e.notes}
                      </p>
                    )}
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* --- RENDER MONTH GRID VIEW (Dense block overview) --- */}
      {activeView === 'calendar-grid' && (
        <div id="grid-view-body" className="flex-1 overflow-y-auto p-1 bg-slate-50 select-none">
          <div id="grid-large-month" className="grid grid-cols-7 gap-[1px] bg-slate-200/70 rounded-xl overflow-hidden border border-slate-100 shadow-sm">
            {calendarGridDays.map((v, index) => {
              const isSelected = selectedDate === v.dateString;
              const isToday = v.dateString === '2026-06-06';
              const dayEvents = eventsByDate[v.dateString] || [];

              return (
                <div
                  key={index}
                  id={`dense-cell-${v.dateString}`}
                  onClick={() => setSelectedDate(v.dateString)}
                  className={`min-h-[114px] bg-white p-1 flex flex-col justify-start relative cursor-pointer hover:bg-slate-50 transition-colors ${
                    isSelected ? 'bg-blue-50/40 ring-1 ring-inset ring-blue-200' : ''
                  }`}
                >
                  {/* Day marker label */}
                  <div className="flex justify-between items-center mb-1">
                    <span 
                      id={`dense-day-num-${v.dateString}`}
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        isToday 
                          ? 'bg-blue-600 text-white font-extrabold shadow-sm' 
                          : isSelected 
                          ? 'bg-blue-50 text-blue-600 font-extrabold' 
                          : v.isPadding 
                          ? 'text-slate-300' 
                          : 'text-slate-500'
                      }`}
                    >
                      {v.day}
                    </span>
                    {dayEvents.length > 0 && (
                      <span className="text-[8px] font-black text-slate-400 bg-slate-100 rounded px-1 scale-90">
                        ×{dayEvents.length}
                      </span>
                    )}
                  </div>

                  {/* Dense event blocks representation */}
                  <div className="flex-1 flex flex-col gap-0.5 overflow-hidden">
                    {dayEvents.slice(0, 3).map((e) => {
                      const spec = COLOR_MAP[e.color] || COLOR_MAP.blue;
                      return (
                        <div
                          key={e.id}
                          id={`dense-event-strip-${e.id}`}
                          className={`text-[8px] font-bold px-1 py-0.5 rounded leading-tight truncate border-l-2 max-w-full ${spec.bg} ${spec.border}`}
                          title={e.title}
                        >
                          {e.title}
                        </div>
                      );
                    })}
                    {dayEvents.length > 3 && (
                      <div className="text-[7.5px] font-bold text-center text-slate-400 py-0.5 block">
                        +{dayEvents.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* --- RENDER DAILY SCHEDULE/TIMELINE VIEW --- */}
      {activeView === 'calendar-day' && (
        <div id="day-view-body" className="flex-1 flex flex-col min-h-0 bg-slate-50">
          
          {/* Day details strip top */}
          <div id="day-strip-panel" className="bg-white px-4 py-2 border-b border-slate-100 flex items-center justify-between select-none">
            <span className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
              <CalendarIcon className="w-3.5 h-3.5 text-blue-600" />
              <span>June 6, 2026 Timeline</span>
            </span>
            <span className="text-[10px] text-white bg-blue-600 font-extrabold px-2 py-0.5 rounded-full uppercase">
              SATURDAY
            </span>
          </div>

          <div id="timeline-scroll-container" className="flex-1 overflow-y-auto p-4 space-y-4">
            {hourSlots.map((slot, sIdx) => {
              // Align with real colored specs
              const spec = COLOR_MAP[slot.color] || COLOR_MAP.blue;
              return (
                <div key={sIdx} id={`timeline-slot-${sIdx}`} className="grid grid-cols-[68px_1fr] gap-3 items-start relative select-text">
                  <div className="text-right text-[10px] font-bold text-slate-400 py-1 font-mono">
                    {slot.label}
                  </div>
                  
                  <div className={`p-3 rounded-2xl border-l-4 shadow-sm flex flex-col gap-1 ${spec.bg} ${spec.border}`}>
                    <div className="flex items-start justify-between gap-2">
                      <h5 className="font-extrabold text-xs text-slate-800 leading-snug">{slot.title}</h5>
                      <span className="text-[8px] font-bold text-slate-400 shrink-0 uppercase bg-white/70 px-1.5 py-0.5 rounded">
                        {slot.duration}
                      </span>
                    </div>
                    {slot.desc && (
                      <p className="text-[10px] text-slate-500 leading-normal border-t border-dashed border-slate-200/50 pt-1 mt-0.5 line-clamp-1">
                        {slot.desc}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
