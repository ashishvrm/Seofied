import type { Database } from '@/lib/supabase/database.types';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { screenDefinition, type AppScreen, type ClientScreen } from '../navigation/screens';

export type TaskPriority = Database['public']['Enums']['task_priority'];

export type Task = {
  id: string;
  title: string;
  area: AppScreen;
  assigneeName: string;
  /** YYYY-MM-DD, or null when undated. */
  dueDate: string | null;
  priority: TaskPriority;
  completedAt: string | null;
  createdAt: string;
};

export type NewTask = { title: string; area: ClientScreen; assigneeName: string; dueDate: string | null; priority: TaskPriority };

export const TASK_PRIORITIES: readonly TaskPriority[] = ['urgent', 'high', 'medium', 'low'];

const PRIORITY_DETAILS: Record<TaskPriority, { label: string; color: PaletteColor }> = {
  urgent: { label: 'Urgent', color: 'danger' },
  high: { label: 'High', color: 'chart-4' },
  medium: { label: 'Medium', color: 'chart-2' },
  low: { label: 'Low', color: 'muted' },
};

export function priorityLabel(priority: TaskPriority): string {
  return PRIORITY_DETAILS[priority].label;
}

export function priorityColor(priority: TaskPriority): PaletteColor {
  return PRIORITY_DETAILS[priority].color;
}

/** The areas tasks usually come from, each with the color used for it everywhere. */
const AREA_COLORS: Partial<Record<AppScreen, PaletteColor>> = {
  audit: 'chart-3',
  links: 'chart-1',
  content: 'chart-4',
  ads: 'chart-5',
  reports: 'chart-6',
  keywords: 'chart-2',
};

export const TASK_AREAS: readonly ClientScreen[] = ['audit', 'content', 'keywords', 'links', 'ads', 'reports', 'local', 'citations', 'gbp', 'ai', 'pages'];

export function areaLabel(area: AppScreen): string {
  return screenDefinition(area).navigationLabel;
}

export function areaColor(area: AppScreen): PaletteColor {
  return AREA_COLORS[area] ?? 'chart-2';
}

export function isDone(task: Task): boolean {
  return task.completedAt !== null;
}
