import type { NewTask, Task } from '@/domain/tasks/task';
import type { Tables } from '@/lib/supabase/database.types';
import { SupabaseRepository } from './SupabaseRepository';

const TASK_COLUMNS = 'id, title, area, assignee_name, due_date, priority, completed_at, created_at';

type TaskRow = Pick<Tables<'tasks'>, 'id' | 'title' | 'area' | 'assignee_name' | 'due_date' | 'priority' | 'completed_at' | 'created_at'>;

/** A client's tasks. */
export class TaskRepository extends SupabaseRepository {
  async listForClient(clientId: string): Promise<Task[]> {
    const rows = await this.required('List tasks', this.supabase.from('tasks').select(TASK_COLUMNS).eq('client_id', clientId).order('position'));
    return rows.map(TaskRepository.toTask);
  }

  async create(clientId: string, task: NewTask, createdBy: string): Promise<Task> {
    const row = await this.required(
      'Create task',
      this.supabase
        .from('tasks')
        .insert({
          client_id: clientId,
          title: task.title.trim(),
          area: task.area,
          assignee_name: task.assigneeName.trim(),
          due_date: task.dueDate,
          priority: task.priority,
          created_by: createdBy,
        })
        .select(TASK_COLUMNS)
        .single(),
    );
    return TaskRepository.toTask(row);
  }

  async setCompleted(taskId: string, isCompleted: boolean): Promise<void> {
    await this.execute(
      'Update task',
      this.supabase
        .from('tasks')
        .update({ completed_at: isCompleted ? new Date().toISOString() : null })
        .eq('id', taskId),
    );
  }

  async remove(taskId: string): Promise<void> {
    await this.execute('Delete task', this.supabase.from('tasks').delete().eq('id', taskId));
  }

  private static toTask(row: TaskRow): Task {
    return {
      id: row.id,
      title: row.title,
      area: row.area,
      assigneeName: row.assignee_name,
      dueDate: row.due_date,
      priority: row.priority,
      completedAt: row.completed_at,
      createdAt: row.created_at,
    };
  }
}
