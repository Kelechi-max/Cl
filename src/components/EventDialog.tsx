/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { CalendarEvent, TaskItem, TaskList } from '../types';
import { COLOR_MAP } from '../data';
import { X, Save, Calendar, Clock, Folder, Check, MessageSquare, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface EventDialogProps {
  isOpen: boolean;
  onClose: () => void;
  lists: TaskList[];
  onSaveEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onSaveTask: (task: Omit<TaskItem, 'id' | 'completed'>) => void;
  selectedDate: string; // YYYY-MM-DD
  selectedEvent: CalendarEvent | null; // If viewing/editing an event
  onDeleteEvent?: (id: string) => void;
}

export default function EventDialog({
  isOpen,
  onClose,
  lists,
  onSaveEvent,
  onSaveTask,
  selectedDate,
  selectedEvent,
  onDeleteEvent,
}: EventDialogProps) {
  const [mode, setMode] = useState<'create' | 'view'>(selectedEvent ? 'view' : 'create');
  const [creationType, setCreationType] = useState<'event' | 'task'>('event');

  // Input States
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(selectedDate);
  const [startTime, setStartTime] = useState('14:00');
  const [endTime, setEndTime] = useState('15:00');
  const [color, setColor] = useState('blue');
  const [category, setCategory] = useState('Work');
  const [listId, setListId] = useState('inbox');
  const [location, setLocation] = useState('');

  // Keeps track of which text input is currently active for our Simulated Keyboard typing!
  const [activeInputRef, setActiveInputRef] = useState<'title' | 'notes'>('title');

  // Ref triggers for standard HTML elements
  const titleInputRef = useRef<HTMLInputElement>(null);
  const notesTextAreaRef = useRef<HTMLTextAreaElement>(null);

  // Sync inputs if viewing or resetting
  useEffect(() => {
    if (selectedEvent) {
      setMode('view');
    } else {
      setMode('create');
      // Reset inputs
      setTitle('');
      setNotes('');
      setDate(selectedDate);
      setStartTime('14:00');
      setEndTime('15:00');
      setColor('blue');
      setCategory('Work');
      setListId('inbox');
      setLocation('');
    }
  }, [selectedEvent, selectedDate, isOpen]);

  // Keys for simulated Android/Outlook Keyboard
  const keysRow1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
  const keysRow2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
  const keysRow3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm'];

  // Handle simulated keyboard button triggers
  const handleVirtualKeyClick = (char: string) => {
    if (activeInputRef === 'title') {
      setTitle((prev) => prev + char);
      titleInputRef.current?.focus();
    } else {
      setNotes((prev) => prev + char);
      notesTextAreaRef.current?.focus();
    }
  };

  const handleVirtualBackspace = () => {
    if (activeInputRef === 'title') {
      setTitle((prev) => prev.slice(0, -1));
      titleInputRef.current?.focus();
    } else {
      setNotes((prev) => prev.slice(0, -1));
      notesTextAreaRef.current?.focus();
    }
  };

  const handleVirtualSpace = () => {
    if (activeInputRef === 'title') {
      setTitle((prev) => prev + ' ');
      titleInputRef.current?.focus();
    } else {
      setNotes((prev) => prev + ' ');
      notesTextAreaRef.current?.focus();
    }
  };

  // Submit form trigger
  const handleSaveSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!title.trim()) {
      alert("Title details are required!");
      return;
    }

    if (creationType === 'event') {
      onSaveEvent({
        title: title.trim(),
        date,
        startTime,
        endTime,
        color,
        category,
        notes: notes.trim(),
        location: location.trim() || undefined,
      });
    } else {
      onSaveTask({
        title: title.trim(),
        notes: notes.trim() || undefined,
        listId,
        date: date || undefined,
      });
    }

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div id="dialog-overlay-fullscreen" className="absolute inset-0 z-50 bg-slate-950/40 flex flex-col justify-end">
      
      {/* Background Dimmer Tap to close */}
      <div id="dialog-backing-tap" className="absolute inset-0 cursor-pointer" onClick={onClose} />

      {/* Slide-Up Dialog Body */}
      <motion.div
        id="dialog-slideup-wrapper"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 22, stiffness: 220 }}
        className="w-full bg-white rounded-t-[36px] shadow-2xl overflow-hidden z-50 flex flex-col max-h-[92%] relative"
      >
        {/* Notch Drawer Handle */}
        <div className="w-12 h-1 bg-slate-250 rounded-full mx-auto mt-3 select-none shrink-0" />

        {/* --- VIEW ONLY CARD MODALS --- */}
        {mode === 'view' && selectedEvent ? (
          <div id="view-mode-panel" className="p-6 flex flex-col min-h-0 select-text">
            {/* View Header */}
            <div className="flex justify-between items-start mb-4">
              <span className={`text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full ${
                COLOR_MAP[selectedEvent.color]?.bg || 'bg-slate-100 text-slate-800'
              }`}>
                {selectedEvent.category}
              </span>
              <button 
                id="btn-close-view"
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer text-slate-500 hover:text-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Event Title */}
            <h3 id="view-event-title" className="text-xl font-extrabold text-slate-900 leading-tight mb-4 select-text">
              {selectedEvent.title}
            </h3>

            {/* Info Items List Container */}
            <div className="space-y-3 pt-2 border-t border-slate-100 max-y-64 overflow-y-auto">
              {/* Date Block */}
              <div className="flex items-center gap-3 text-slate-600">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <div className="text-xs font-semibold">
                  <span className="block text-[10px] text-slate-400 uppercase font-black">Date</span>
                  <span>{selectedDate}</span>
                </div>
              </div>

              {/* Time Block */}
              <div className="flex items-center gap-3 text-slate-600">
                <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                <div className="text-xs font-semibold">
                  <span className="block text-[10px] text-slate-400 uppercase font-black">Timeline Range</span>
                  <span>{selectedEvent.startTime} – {selectedEvent.endTime}</span>
                </div>
              </div>

              {/* Location Block */}
              {selectedEvent.location && (
                <div className="flex items-center gap-3 text-slate-600">
                  <MessageSquare className="w-4 h-4 text-slate-400 shrink-0" />
                  <div className="text-xs font-semibold">
                    <span className="block text-[10px] text-slate-400 uppercase font-black">Location Link</span>
                    <span className="text-blue-600 break-all">{selectedEvent.location}</span>
                  </div>
                </div>
              )}

              {/* Notes Block */}
              {selectedEvent.notes && (
                <div className="flex items-start gap-3 text-slate-600 mt-2">
                  <AlignLeftIcon className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div className="text-xs font-semibold leading-relaxed">
                    <span className="block text-[10px] text-slate-400 uppercase font-black mb-0.5">Notes Description</span>
                    <p className="text-slate-600 whitespace-pre-wrap">{selectedEvent.notes}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions Tray */}
            <div id="view-actions-tray" className="mt-8 border-t border-slate-100 pt-4 flex gap-2">
              {onDeleteEvent && (
                <button 
                  id="btn-view-delete"
                  onClick={() => {
                    onDeleteEvent(selectedEvent.id);
                    onClose();
                  }}
                  className="flex-1 py-3 px-4 bg-rose-50 hover:bg-rose-100 border border-rose-100 font-extrabold text-xs text-rose-600 rounded-2xl transition-colors shrink-0 flex items-center justify-center cursor-pointer"
                >
                  Delete Event
                </button>
              )}
              <button 
                id="btn-view-dismiss"
                onClick={onClose}
                className="flex-1 py-3 px-4 bg-slate-900 hover:bg-slate-800 font-extrabold text-xs text-white rounded-2xl transition-colors flex items-center justify-center cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* --- CREATION FORM MODE --- */
          <form id="creator-form-panel" onSubmit={handleSaveSubmit} className="flex flex-col min-h-0">
            
            {/* Option Bar Header with Folder & SAVE Button */}
            <div id="creator-top-action-bar" className="h-[52px] px-5 border-b border-slate-100 flex items-center justify-between select-none">
              <div className="flex gap-2">
                <button 
                  type="button" 
                  id="btn-tab-creation-event"
                  onClick={() => setCreationType('event')}
                  className={`py-1 px-3 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    creationType === 'event' 
                      ? 'bg-blue-100 text-blue-700' 
                      : 'bg-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Event Create
                </button>
                <button 
                  type="button" 
                  id="btn-tab-creation-task"
                  onClick={() => setCreationType('task')}
                  className={`py-1 px-3 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    creationType === 'task' 
                      ? 'bg-blue-100 text-blue-700' 
                      : 'bg-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Task Item
                </button>
              </div>

              {/* Close Button */}
              <button 
                type="button"
                id="btn-close-creator"
                onClick={onClose}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Inputs Section */}
            <div id="creator-scrollable-fields" className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[280px]">
              
              {/* Bullet row matching Screen 3 */}
              <div className="flex items-start gap-3">
                <span className={`w-3.5 h-3.5 rounded-full mt-2.5 shrink-0 select-none ${
                  creationType === 'event' ? COLOR_MAP[color]?.dot || 'bg-blue-500' : 'bg-slate-400'
                }`} />
                <div className="flex-1 space-y-3 min-w-0">
                  {/* Title Field */}
                  <input
                    ref={titleInputRef}
                    id="input-creator-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onFocus={() => setActiveInputRef('title')}
                    placeholder={creationType === 'event' ? "What event is scheduled?" : "What would you like to do?"}
                    className="w-full text-sm font-bold border-b border-slate-100 focus:border-blue-500 pb-1 focus:outline-none placeholder-slate-400 text-slate-800"
                    maxLength={64}
                    required
                  />

                  {/* Notes Field */}
                  <textarea
                    ref={notesTextAreaRef}
                    id="input-creator-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    onFocus={() => setActiveInputRef('notes')}
                    placeholder="Description notes..."
                    rows={2}
                    className="w-full text-xs font-semibold text-slate-600 placeholder-slate-400 border-none bg-slate-50 rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-blue-100 resize-none"
                    maxLength={140}
                  />
                </div>
              </div>

              {/* Calendar Event details */}
              {creationType === 'event' ? (
                <div id="details-event-specific" className="space-y-3 pt-3 border-t border-slate-100 text-xs">
                  
                  {/* Grid params */}
                  <div className="grid grid-cols-2 gap-2">
                    {/* Time Input */}
                    <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <div className="flex-1">
                        <span className="block text-[8px] text-slate-400 font-extrabold uppercase mb-0.5">Start</span>
                        <input 
                          id="input-start-time"
                          type="time" 
                          value={startTime}
                          onChange={(e) => setStartTime(e.target.value)}
                          className="font-bold text-slate-700 bg-transparent outline-none w-full border-none p-0"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <div className="flex-1">
                        <span className="block text-[8px] text-slate-400 font-extrabold uppercase mb-0.5">End</span>
                        <input 
                          id="input-end-time"
                          type="time" 
                          value={endTime}
                          onChange={(e) => setEndTime(e.target.value)}
                          className="font-bold text-slate-700 bg-transparent outline-none w-full border-none p-0"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Grid row params */}
                  <div className="grid grid-cols-2 gap-2">
                    {/* Category Selection */}
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] text-slate-400 font-extrabold uppercase pl-1.5">Category</span>
                      <div className="relative">
                        <select
                          id="select-category"
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2 px-3 appearance-none font-bold text-slate-700 focus:outline-none cursor-pointer"
                        >
                          <option>Work</option>
                          <option>Marketing</option>
                          <option>Meeting</option>
                          <option>Operations</option>
                          <option>Creative</option>
                          <option>Sync</option>
                          <option>Travel</option>
                          <option>Health</option>
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
                      </div>
                    </div>

                    {/* Color Presets Picker */}
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] text-slate-400 font-extrabold uppercase pl-1.5">Aesthetic Color</span>
                      <div className="flex h-9 items-center justify-around bg-slate-50 border border-slate-100 rounded-xl px-2">
                        {Object.keys(COLOR_MAP).slice(0, 5).map((colorName) => (
                          <button
                            key={colorName}
                            type="button"
                            id={`color-preset-${colorName}`}
                            onClick={() => setColor(colorName)}
                            className={`w-4.5 h-4.5 rounded-full transition-transform active:scale-90 flex items-center justify-center cursor-pointer ${
                              COLOR_MAP[colorName]?.dot || 'bg-slate-400'
                            }`}
                          >
                            {color === colorName && <Check className="w-2.5 h-2.5 text-white stroke-[3px]" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Location field */}
                  <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-100 rounded-xl p-2 md:p-2.5">
                    <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                    <input 
                      id="input-location"
                      type="text" 
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Add Meeting Location or Zoom URL Web link"
                      className="flex-1 bg-transparent border-none text-xs font-semibold text-slate-700 outline-none placeholder-slate-450 p-0"
                    />
                  </div>

                </div>
              ) : (
                /* Tasks field details */
                <div id="details-task-specific" className="space-y-3 pt-3 border-t border-slate-100 text-xs">
                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] text-slate-400 font-extrabold uppercase pl-1.5">Destined Task List Folder</span>
                    <div className="relative">
                      <select
                        id="select-task-folder"
                        value={listId}
                        onChange={(e) => setListId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2 px-3 appearance-none font-bold text-slate-700 focus:outline-none cursor-pointer"
                      >
                        {lists.map((l) => (
                          <option key={l.id} value={l.id}>{l.name}</option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Simulated Mobile/Android Keyboard matching Screen 3 */}
            <div id="mock-android-keyboard" className="bg-slate-100 border-t border-slate-200 px-1 py-1.5 select-none shrink-0">
              {/* Keys Layout Row 1 */}
              <div className="flex justify-center gap-1 mb-1">
                {keysRow1.map((char) => (
                  <button
                    key={char}
                    type="button"
                    onClick={() => handleVirtualKeyClick(char)}
                    className="flex-1 max-w-[32px] h-[34px] bg-white border border-slate-200/80 rounded-md text-xs font-semibold text-slate-800 flex items-center justify-center cursor-pointer hover:bg-slate-200/50 active:scale-95 transition-all uppercase"
                  >
                    {char}
                  </button>
                ))}
              </div>

              {/* Keys Layout Row 2 */}
              <div className="flex justify-center gap-1 mb-1 px-[3%]">
                {keysRow2.map((char) => (
                  <button
                    key={char}
                    type="button"
                    onClick={() => handleVirtualKeyClick(char)}
                    className="flex-1 max-w-[32px] h-[34px] bg-white border border-slate-200/80 rounded-md text-xs font-semibold text-slate-800 flex items-center justify-center cursor-pointer hover:bg-slate-200/50 active:scale-95 transition-all uppercase"
                  >
                    {char}
                  </button>
                ))}
              </div>

              {/* Keys Layout Row 3 */}
              <div className="flex justify-center gap-1.5 px-[8%] items-center">
                {/* Simulated Numbers Shift key symbol */}
                <span className="text-[9px] text-slate-400 font-extrabold w-8">123</span>
                
                {keysRow3.map((char) => (
                  <button
                    key={char}
                    type="button"
                    onClick={() => handleVirtualKeyClick(char)}
                    className="flex-1 max-w-[30px] h-[34px] bg-white border border-slate-200/80 rounded-md text-xs font-semibold text-slate-800 flex items-center justify-center cursor-pointer hover:bg-slate-200/50 active:scale-95 transition-all uppercase"
                  >
                    {char}
                  </button>
                ))}

                {/* Backspace Button */}
                <button
                  type="button"
                  onClick={handleVirtualBackspace}
                  className="w-10 h-[34px] bg-slate-200 hover:bg-slate-300 border border-slate-300 rounded-md text-xs text-slate-700 flex items-center justify-center cursor-pointer active:scale-95 transition-all font-bold"
                  title="Virtual Backspace Delete"
                >
                  ⌫
                </button>
              </div>

              {/* Bottom Row - Spacer bar and Save Trigger */}
              <div className="flex justify-between items-center gap-2 mt-1.5 px-3">
                <span className="text-xl text-slate-400">🙂</span>
                
                {/* Virtual Spacebar */}
                <button
                  type="button"
                  onClick={handleVirtualSpace}
                  className="flex-1 h-9 bg-white border border-slate-200/80 rounded-lg text-slate-400 text-xs flex items-center justify-center font-bold cursor-pointer active:scale-95 shadow-sm"
                >
                  space
                </button>

                {/* Save button mimicking Screen 3 "Save" style */}
                <button
                  type="submit"
                  id="btn-dialog-save"
                  className="h-9 px-6 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1 transition-colors shadow-md shadow-blue-500/25 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
              </div>
            </div>

          </form>
        )}

      </motion.div>
    </div>
  );
}

// Simple Helper component for Notes Row UI represent
interface AlignLeftProps {
  className?: string;
}
function AlignLeftIcon({ className }: AlignLeftProps) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <line x1="17" y1="10" x2="3" y2="10"></line>
      <line x1="21" y1="6" x2="3" y2="6"></line>
      <line x1="21" y1="14" x2="3" y2="14"></line>
      <line x1="17" y1="18" x2="3" y2="18"></line>
    </svg>
  );
}
