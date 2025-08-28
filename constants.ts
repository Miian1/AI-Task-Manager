import { Status } from './types';

export const KANBAN_COLUMNS = [
  { id: Status.Todo, title: 'To Do' },
  { id: Status.InProgress, title: 'In Progress' },
  { id: Status.Done, title: 'Done' },
];
