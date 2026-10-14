import { daysFromToday, parseDate } from '@/lib/format/formatters';
import { isDone, type Task } from './task';

export type TaskBucket = 'today' | 'thisWeek' | 'later' | 'done';
export type TaskFilter = 'all' | 'mine' | 'devTeam';

export const TASK_BUCKETS: readonly { bucket: TaskBucket; label: string }[] = [
  { bucket: 'today', label: 'Today' },
  { bucket: 'thisWeek', label: 'This week' },
  { bucket: 'later', label: 'Later' },
  { bucket: 'done', label: 'Done' },
];

const DEV_TEAM = 'Dev team';
const DAY_IN_MS = 24 * 60 * 60 * 1000;

/** Groups, filters and summarises a client's tasks for the Tasks screen. */
export class TaskBoard {
  constructor(
    private readonly tasks: readonly Task[],
    private readonly today = new Date(),
  ) {}

  /** "Mine" matches the signed-in person's first name, as tasks are assigned by name. */
  filtered(filter: TaskFilter, myFirstName: string): TaskBoard {
    if (filter === 'all') return this;
    const me = myFirstName.trim().toLowerCase();
    const matches = (task: Task) =>
      filter === 'devTeam' ? task.assigneeName === DEV_TEAM : Boolean(me) && task.assigneeName.trim().split(/\s+/)[0].toLowerCase() === me;
    return new TaskBoard(this.tasks.filter(matches), this.today);
  }

  bucketOf(task: Task): TaskBucket {
    if (isDone(task)) return 'done';
    if (!task.dueDate) return 'later';
    const days = daysFromToday(task.dueDate, this.today);
    if (days <= 0) return 'today';
    return days <= 7 ? 'thisWeek' : 'later';
  }

  inBucket(bucket: TaskBucket): Task[] {
    return this.tasks
      .filter((task) => this.bucketOf(task) === bucket)
      .sort((first, second) => (first.dueDate ?? '9999').localeCompare(second.dueDate ?? '9999'));
  }

  get openCount(): number {
    return this.tasks.filter((task) => !isDone(task)).length;
  }

  get doneCount(): number {
    return this.tasks.length - this.openCount;
  }

  /** Number of distinct areas with open tasks. */
  get openAreaCount(): number {
    return new Set(this.tasks.filter((task) => !isDone(task)).map((task) => task.area)).size;
  }

  openCountByArea(): Map<Task['area'], number> {
    const counts = new Map<Task['area'], number>();
    for (const task of this.tasks) {
      if (!isDone(task)) counts.set(task.area, (counts.get(task.area) ?? 0) + 1);
    }
    return counts;
  }

  /** Open tasks at the end of each of the last `days` days (created and not yet completed). */
  burndown(days: number): { date: Date; openTasks: number }[] {
    const endOfToday = new Date(this.today.getFullYear(), this.today.getMonth(), this.today.getDate() + 1).getTime();
    return Array.from({ length: days }, (_, index) => {
      const dayEnd = endOfToday - (days - 1 - index) * DAY_IN_MS;
      const openTasks = this.tasks.filter((task) => {
        const created = parseDate(task.createdAt).getTime();
        const completed = task.completedAt ? parseDate(task.completedAt).getTime() : Infinity;
        return created < dayEnd && completed >= dayEnd;
      }).length;
      return { date: new Date(dayEnd - 1), openTasks };
    });
  }
}
