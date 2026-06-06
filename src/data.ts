/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CalendarEvent, TaskItem, TaskList } from './types';

// Let's create beautiful starter events for June 2026 (current month based on date: 2026-06-06)
export const initialEvents: CalendarEvent[] = [];

export const initialLists: TaskList[] = [
  { id: 'inbox', name: 'Inbox', color: 'bg-blue-500', count: 0 },
  { id: 'baseball', name: 'Baseball and Fitness', color: 'bg-slate-400', count: 0 },
  { id: 'office', name: 'Office', color: 'bg-red-500', count: 0 },
  { id: 'home', name: 'Home', color: 'bg-emerald-500', count: 0 },
  { id: 'school', name: 'School', color: 'bg-fuchsia-500', count: 0 },
  { id: 'finances', name: 'Finances', color: 'bg-teal-500', count: 0 },
  { id: 'church', name: 'Church', color: 'bg-amber-500', count: 0 },
  { id: 'web', name: 'Web and Writing', color: 'bg-indigo-500', count: 0 }
];

export const initialTasks: TaskItem[] = [];

// Aesthetic presets mapping colors
export const COLOR_MAP: Record<string, { bg: string, text: string, border: string, dot: string, accent: string }> = {
  blue: {
    bg: 'bg-sky-100 hover:bg-sky-200 text-sky-800 border-sky-400',
    text: 'text-sky-800',
    border: 'border-sky-400',
    dot: 'bg-sky-500',
    accent: 'sky'
  },
  purple: {
    bg: 'bg-fuchsia-100 hover:bg-fuchsia-200 text-fuchsia-800 border-fuchsia-400',
    text: 'text-fuchsia-800',
    border: 'border-fuchsia-400',
    dot: 'bg-fuchsia-500',
    accent: 'fuchsia'
  },
  magenta: {
    bg: 'bg-pink-100 hover:bg-pink-200 text-pink-800 border-pink-400',
    text: 'text-pink-800',
    border: 'border-pink-400',
    dot: 'bg-pink-500',
    accent: 'pink'
  },
  brown: {
    bg: 'bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-600',
    text: 'text-amber-900',
    border: 'border-amber-600',
    dot: 'bg-amber-700',
    accent: 'amber'
  },
  green: {
    bg: 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border-emerald-400',
    text: 'text-emerald-800',
    border: 'border-emerald-400',
    dot: 'bg-emerald-500',
    accent: 'emerald'
  },
  yellow: {
    bg: 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800 border-yellow-400',
    text: 'text-yellow-800',
    border: 'border-yellow-400',
    dot: 'bg-yellow-500',
    accent: 'yellow'
  },
  cyan: {
    bg: 'bg-cyan-100 hover:bg-cyan-200 text-cyan-800 border-cyan-400',
    text: 'text-cyan-800',
    border: 'border-cyan-400',
    dot: 'bg-cyan-500',
    accent: 'cyan'
  },
  pink: {
    bg: 'bg-rose-100 hover:bg-rose-200 text-rose-800 border-rose-400',
    text: 'text-rose-800',
    border: 'border-rose-400',
    dot: 'bg-rose-500',
    accent: 'rose'
  }
};
