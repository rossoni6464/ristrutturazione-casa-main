

export type CategoryType = 
  | 'elettrico' 
  | 'idraulica' 
  | 'muratura' 
  | 'finiture' 
  | 'arredamento' 
  | 'giardino' 
  | 'altro';

export type TaskStatus = 'todo' | 'inprogress' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: CategoryType;
  startDate?: string; // ISO date string per la data di inizio
  dueDate: string; // ISO date string
  status: TaskStatus;
  createdAt: string; // ISO date string
}

export interface CategoryInfo {
  id: CategoryType;
  label: string;
  color: string;
}

export interface KanbanColumn {
  id: TaskStatus;
  title: string;
  backgroundColor: string;
}
