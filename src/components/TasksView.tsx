/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { TaskItem, TaskList } from '../types';
import { 
  Check, 
  Plus, 
  Trash2, 
  ChevronRight, 
  ChevronLeft, 
  Folder, 
  PlusCircle, 
  Info,
  Circle,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TasksViewProps {
  tasks: TaskItem[];
  lists: TaskList[];
  setTasks: React.Dispatch<React.SetStateAction<TaskItem[]>>;
  setLists: React.Dispatch<React.SetStateAction<TaskList[]>>;
  onOpenAddModal: () => void;
}

export default function TasksView({
  tasks,
  lists,
  setTasks,
  setLists,
  onOpenAddModal,
}: TasksViewProps) {
  // Store the active category list view ('all' or ID of specific list)
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [newListName, setNewListName] = useState('');
  const [showAddNewList, setShowAddNewList] = useState(false);
  const [quickTaskTitle, setQuickTaskTitle] = useState('');

  // Count active/uncompleted tasks dynamically for each list
  const listCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    lists.forEach((l) => {
      counts[l.id] = tasks.filter((t) => t.listId === l.id && !t.completed).length;
    });
    return counts;
  }, [tasks, lists]);

  // Click handler to toggle task completion state
  const toggleTaskCompletion = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  // Click handler to delete a task
  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  // Click handler to insert a brand new custom secondary folder list
  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;

    const newListId = newListName.toLowerCase().replace(/\s+/g, '-');
    
    // Check for duplicate keys
    if (lists.some(l => l.id === newListId)) {
      alert("List with this key identifier already exists!");
      return;
    }

    const COLORS = [
      'bg-indigo-500', 
      'bg-pink-500', 
      'bg-teal-500', 
      'bg-yellow-500', 
      'bg-sky-500', 
      'bg-emerald-500',
      'bg-red-500'
    ];
    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];

    const newList: TaskList = {
      id: newListId,
      name: newListName.trim(),
      color: randomColor,
      count: 0
    };

    setLists((prev) => [...prev, newList]);
    setNewListName('');
    setShowAddNewList(false);
  };

  // Click handler for quick inline task additions inside an active list
  const handleQuickAddTask = (e: React.FormEvent, currentId: string) => {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;

    const newTask: TaskItem = {
      id: `task-${Date.now()}`,
      title: quickTaskTitle.trim(),
      listId: currentId,
      completed: false,
      date: '2026-06-06'
    };

    setTasks((prev) => [...prev, newTask]);
    setQuickTaskTitle('');
  };

  // Get current active folder list detail
  const currentListDetail = useMemo(() => {
    return lists.find((l) => l.id === selectedListId);
  }, [lists, selectedListId]);

  // Filtered tasks representing current view status
  const currentCategoryTasks = useMemo(() => {
    if (!selectedListId) return [];
    return tasks.filter((t) => t.listId === selectedListId);
  }, [tasks, selectedListId]);

  // Split tasks into Active and Completed subgroups
  const [activeTasks, completedTasks] = useMemo(() => {
    const active = currentCategoryTasks.filter((t) => !t.completed);
    const completed = currentCategoryTasks.filter((t) => t.completed);
    return [active, completed];
  }, [currentCategoryTasks]);

  return (
    <div id="tasks-viewport-root" className="flex-1 flex flex-col h-full bg-white relative overflow-hidden">
      
      {/* HEADER SECTION */}
      <div id="tasks-header" className="h-[56px] px-5 border-b border-slate-100 flex items-center justify-between z-30 shrink-0 select-none">
        {selectedListId ? (
          <button 
            id="btn-tasks-back"
            onClick={() => setSelectedListId(null)}
            className="flex items-center gap-1.5 font-bold text-sm text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Folder Hub</span>
          </button>
        ) : (
          <h2 className="font-extrabold text-xl text-slate-800 tracking-tight">Tasks</h2>
        )}

        <div className="flex items-center gap-2">
          {!selectedListId && (
            <button 
              id="btn-trigger-list-form"
              onClick={() => setShowAddNewList(!showAddNewList)}
              className="p-1 rounded-full text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer flex items-center justify-center"
              title="Add a custom list category"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
          <span className="text-[10px] text-slate-400 font-bold bg-slate-100 px-2.5 py-1 rounded-full uppercase flex items-center gap-1">
            <Info className="w-3.5 h-3.5" />
            <span>Tasks Engine</span>
          </span>
        </div>
      </div>

      {/* RENDER CATEGORIES OVERVIEW PORTAL */}
      {!selectedListId ? (
        <div id="lists-main-portal" className="flex-1 overflow-y-auto p-4 space-y-6">
          
          {/* List adding popup view drawer */}
          <AnimatePresence>
            {showAddNewList && (
              <motion.form 
                id="form-add-list"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onSubmit={handleCreateList}
                className="bg-slate-50 border border-slate-200/60 rounded-2xl p-3 flex gap-2"
              >
                <input 
                  id="input-list-name"
                  type="text" 
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="Create list (e.g. Shopping)"
                  className="flex-1 bg-white border border-slate-200/80 rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 placeholder-slate-400"
                  maxLength={24}
                  autoFocus
                />
                <button 
                  id="btn-list-submit"
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-3.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Create
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Inbox Main Folder (Special layout) */}
          <div id="category-inbox-section" className="space-y-1.5 select-none">
            {lists.slice(0, 1).map((inbox) => (
              <div 
                key={inbox.id}
                id={`folder-row-${inbox.id}`}
                onClick={() => setSelectedListId(inbox.id)}
                className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:bg-blue-50/20 active:scale-99 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                    <Folder className="w-5 h-5 fill-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-800">{inbox.name}</h4>
                    <span className="text-[10px] text-slate-400 font-bold block">Primary Folder</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full">
                    {listCounts[inbox.id] || 0}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            ))}
          </div>

          {/* Regular Folder Lists Header */}
          <div id="lists-header-group" className="space-y-2 select-none">
            <h3 className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">My Lists</h3>
            
            <div id="other-lists-scroll" className="space-y-2">
              {lists.slice(1).map((list) => (
                <div 
                  key={list.id}
                  id={`folder-row-${list.id}`}
                  onClick={() => setSelectedListId(list.id)}
                  className="py-3 px-4 border border-slate-100 rounded-2xl hover:bg-slate-50/50 flex justify-between items-center cursor-pointer active:scale-99 transition-all group"
                >
                  <div className="flex items-center gap-3.5">
                    {/* Circle Color dot */}
                    <span id={`dot-color-${list.id}`} className={`w-3.5 h-3.5 rounded-full ${list.color}`} />
                    <span className="text-xs font-semibold text-slate-700 group-hover:text-slate-950 truncate max-w-[170px]">
                      {list.name}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-slate-400 px-1.5">
                      {listCounts[list.id] || 0}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* --- RENDER ACTIVE FOLDER DETAIL SUB-PANEL --- */
        <div id="folder-items-detail" className="flex-1 flex flex-col min-h-0 bg-slate-50/40">
          
          {/* Directory Title Card */}
          <div id="directory-label-card" className="bg-white p-4 border-b border-indigo-50/20 select-none">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`w-3.5 h-3.5 rounded-full ${currentListDetail?.color || 'bg-blue-500'}`} />
                <h3 className="font-extrabold text-sm text-slate-800">{currentListDetail?.name}</h3>
              </div>
              <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded">
                {listCounts[selectedListId] || 0} active
              </span>
            </div>
            
            {/* Quick in-line addition field */}
            <form 
              id="form-quick-add"
              onSubmit={(e) => handleQuickAddTask(e, selectedListId)} 
              className="mt-3 flex gap-1.5"
            >
              <input 
                id="input-inline-task"
                type="text" 
                value={quickTaskTitle}
                onChange={(e) => setQuickTaskTitle(e.target.value)}
                placeholder="➕ Quick append task details..."
                className="flex-1 bg-slate-50 border border-slate-200 border-dashed rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 placeholder-slate-400"
                maxLength={48}
              />
              <button 
                id="btn-quick-submit"
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-3 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Sub-Items Scroll List body */}
          <div id="folder-items-scroll" className="flex-1 overflow-y-auto p-4 space-y-4 select-text">
            
            {/* Segment 1: UNCOMPLETED ACTIVE TASKS */}
            <div id="uncompleted-group" className="space-y-2">
              {activeTasks.length === 0 && completedTasks.length === 0 ? (
                <div id="uncompleted-empty" className="h-44 flex flex-col items-center justify-center text-center py-6 select-none">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-1.5">
                    <PlusCircle className="w-5 h-5" />
                  </div>
                  <p className="text-slate-700 font-bold text-xs">No Tasks Logged</p>
                  <p className="text-slate-400 text-[10px] max-w-[200px]">Type above to quick insert checklists or trigger the bottom creator icon.</p>
                </div>
              ) : (
                activeTasks.map((t) => (
                  <motion.div
                    key={t.id}
                    id={`task-item-${t.id}`}
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-white border border-slate-100 rounded-xl shadow-sm flex items-start justify-between gap-3 group transition-all"
                  >
                    <div className="flex items-start gap-2.5 flex-1 min-w-0">
                      <button 
                        id={`btn-toggle-${t.id}`}
                        onClick={() => toggleTaskCompletion(t.id)}
                        className="p-0.5 rounded-full text-slate-300 hover:text-blue-500 cursor-pointer shrink-0 mt-0.5"
                      >
                        <Circle className="w-4 h-4" />
                      </button>
                      <div className="min-w-0">
                        <p id={`task-title-${t.id}`} className="text-xs font-semibold text-slate-800 leading-snug break-words">{t.title}</p>
                        {t.notes && <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1 break-words">{t.notes}</p>}
                      </div>
                    </div>
                    
                    <button 
                      id={`btn-delete-${t.id}`}
                      onClick={() => deleteTask(t.id)}
                      className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity p-0.5"
                      title="Delete task item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ))
              )}
            </div>

            {/* Segment 2: COMPLETED TASKS (Aesthetic grey-out list) */}
            {completedTasks.length > 0 && (
              <div id="completed-group" className="space-y-2 border-t border-slate-100 pt-4">
                <h4 className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase select-none">
                  Completed Tasks ({completedTasks.length})
                </h4>
                
                {completedTasks.map((t) => (
                  <motion.div
                    key={t.id}
                    id={`task-item-${t.id}`}
                    className="p-3 bg-slate-50/40 border border-slate-100 rounded-xl flex items-start justify-between gap-3 group"
                  >
                    <div className="flex items-start gap-2.5 flex-1 min-w-0 opacity-80">
                      <button 
                        id={`btn-toggle-${t.id}`}
                        onClick={() => toggleTaskCompletion(t.id)}
                        className="p-0.5 rounded-full text-blue-600 cursor-pointer shrink-0 mt-0.5"
                      >
                        <CheckCircle2 className="w-4 h-4 fill-blue-50" />
                      </button>
                      <div className="min-w-0 text-left">
                        <p id={`task-title-${t.id}`} className="text-xs font-semibold text-slate-400 line-through leading-snug break-words">{t.title}</p>
                      </div>
                    </div>
                    
                    <button 
                      id={`btn-delete-${t.id}`}
                      onClick={() => deleteTask(t.id)}
                      className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity p-0.5"
                      title="Delete task item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
