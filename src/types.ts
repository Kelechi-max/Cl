/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  color: string; // 'blue' | 'purple' | 'brown' | 'green' | 'magenta' | 'yellow' | 'cyan' | 'pink'
  notes?: string;
  category: string;
  location?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  notes?: string;
  listId: string;
  completed: boolean;
  date?: string; // YYYY-MM-DD
}

export interface TaskList {
  id: string;
  name: string;
  color: string; // css color or tailwind class
  count: number;
}
