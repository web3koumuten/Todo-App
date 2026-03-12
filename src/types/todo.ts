// Todoアイテムの型定義
export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  dueDate?: string; // ISO 8601形式
  label?: string;
  calendarEventId?: string; // Google CalendarのイベントID
  createdAt: string;
  updatedAt: string;
}

export type Priority = Todo["priority"];

export interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  htmlLink?: string;
}
