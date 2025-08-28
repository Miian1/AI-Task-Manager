import { Session as SupabaseSession, User as SupabaseUser } from '@supabase/supabase-js';

export type Session = SupabaseSession;
export type User = SupabaseUser;

export interface Profile {
  id: string;
  updated_at: string;
  full_name: string;
  avatar_url: string;
}

export enum Status {
  Todo = 'todo',
  InProgress = 'inprogress',
  Done = 'done',
}

export enum Priority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
  Urgent = 'Urgent',
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  dueDate: string; // ISO string format
  category: string;
  user_id: string;
}

export type Page = 'dashboard' | 'tasks' | 'calendar' | 'ai-assistant' | 'settings';

export type ToastType = 'success' | 'error' | 'info';

export interface Notification {
  id: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

// AI Action Types for conversational commands
export interface AIActionChat {
    action: 'chat';
    response: string;
}

export interface AIActionDelete {
    action: 'delete';
    taskTitle: string;
}

export interface AIActionEdit {
    action: 'edit';
    taskTitle: string;
}

export interface AIActionInsight {
    action: 'insight';
    taskTitle: string;
}

export type AIActionResponse = AIActionChat | AIActionDelete | AIActionEdit | AIActionInsight;