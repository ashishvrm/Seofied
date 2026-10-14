import { describe, expect, it } from 'vitest';
import type { Task } from './task';
import { TaskBoard } from './TaskBoard';

const today = new Date(2026, 9, 14, 10, 0);

const task = (overrides: Partial<Task>): Task => ({
  id: Math.random().toString(36).slice(2),
  title: 'Fix titles',
  area: 'audit',
  assigneeName: 'Maya Chen',
  dueDate: null,
  priority: 'medium',
  completedAt: null,
  createdAt: '2026-10-01',
  ...overrides,
});

describe('TaskBoard buckets', () => {
  const board = new TaskBoard([], today);

  it('puts overdue and due-today tasks in Today', () => {
    expect(board.bucketOf(task({ dueDate: '2026-10-10' }))).toBe('today');
    expect(board.bucketOf(task({ dueDate: '2026-10-14' }))).toBe('today');
  });

  it('splits the next seven days from later', () => {
    expect(board.bucketOf(task({ dueDate: '2026-10-21' }))).toBe('thisWeek');
    expect(board.bucketOf(task({ dueDate: '2026-10-22' }))).toBe('later');
    expect(board.bucketOf(task({ dueDate: null }))).toBe('later');
  });

  it('puts completed tasks in Done whatever their date', () => {
    expect(board.bucketOf(task({ dueDate: '2026-10-10', completedAt: '2026-10-12' }))).toBe('done');
  });

  it('sorts a bucket by due date with undated last', () => {
    const later = new TaskBoard([task({ id: 'undated' }), task({ id: 'nov', dueDate: '2026-11-30' }), task({ id: 'oct', dueDate: '2026-10-30' })], today);
    expect(later.inBucket('later').map((entry) => entry.id)).toEqual(['oct', 'nov', 'undated']);
  });
});

describe('TaskBoard filters', () => {
  const tasks = [
    task({ id: 'mine', assigneeName: 'maya  Chen' }),
    task({ id: 'dev', assigneeName: 'Dev team' }),
    task({ id: 'other', assigneeName: 'Sam Lee' }),
    task({ id: 'unassigned', assigneeName: '' }),
  ];
  const board = new TaskBoard(tasks, today);
  const ids = (filtered: TaskBoard) => filtered.inBucket('later').map((entry) => entry.id);

  it('matches mine by first name, ignoring case and spacing', () => {
    expect(ids(board.filtered('mine', 'Maya'))).toEqual(['mine']);
  });

  it('matches nothing as mine when the first name is unknown', () => {
    expect(ids(board.filtered('mine', ''))).toEqual([]);
  });

  it('filters the dev team and leaves all alone', () => {
    expect(ids(board.filtered('devTeam', 'Maya'))).toEqual(['dev']);
    expect(board.filtered('all', 'Maya')).toBe(board);
  });
});

describe('TaskBoard counts', () => {
  const board = new TaskBoard(
    [task({ area: 'audit' }), task({ area: 'audit' }), task({ area: 'links' }), task({ area: 'content', completedAt: '2026-10-12', createdAt: '2026-10-11' })],
    today,
  );

  it('counts open, done and open areas', () => {
    expect(board.openCount).toBe(3);
    expect(board.doneCount).toBe(1);
    expect(board.openAreaCount).toBe(2);
    expect(Object.fromEntries(board.openCountByArea())).toEqual({ audit: 2, links: 1 });
  });

  it('charts open tasks at the end of each day', () => {
    const burndown = board.burndown(5);
    expect(burndown).toHaveLength(5);
    expect(burndown.map((day) => day.openTasks)).toEqual([3, 4, 3, 3, 3]);
    expect(burndown.at(-1)?.date.getDate()).toBe(14);
  });
});
