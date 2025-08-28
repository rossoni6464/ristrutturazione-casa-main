
import { toast } from "sonner";
import { Task, CategoryType, TaskStatus } from "@/types/task";

// Helper function to generate unique IDs
export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 11);
};

// Save tasks to localStorage
export const saveTasks = (tasks: Task[]): void => {
  try {
    localStorage.setItem('ristrutturazione-tasks', JSON.stringify(tasks));
  } catch (error) {
    console.error("Errore nel salvare le attività:", error);
    toast.error("Impossibile salvare le attività.");
  }
};

// Load tasks from localStorage
export const loadTasks = (): Task[] => {
  try {
    const tasks = localStorage.getItem('ristrutturazione-tasks');
    return tasks ? JSON.parse(tasks) : getInitialTasks();
  } catch (error) {
    console.error("Errore nel caricare le attività:", error);
    toast.error("Impossibile caricare le attività.");
    return getInitialTasks();
  }
};

// Get tasks filtered by status
export const getTasksByStatus = (tasks: Task[], status: TaskStatus): Task[] => {
  return tasks.filter(task => task.status === status);
};

// Get tasks filtered by category
export const getTasksByCategory = (tasks: Task[], category: CategoryType): Task[] => {
  return tasks.filter(task => task.category === category);
};

// Get initial demo tasks
export const getInitialTasks = (): Task[] => {
  const now = new Date();
  const oneMonthFromNow = new Date(now);
  oneMonthFromNow.setMonth(now.getMonth() + 1);
  
  const twoMonthsFromNow = new Date(now);
  twoMonthsFromNow.setMonth(now.getMonth() + 2);

  const oneWeekFromNow = new Date(now);
  oneWeekFromNow.setDate(now.getDate() + 7);

  return [
    {
      id: generateId(),
      title: "Revisione impianto elettrico",
      description: "Controllo quadro elettrico e adeguamento alla normativa vigente",
      category: "elettrico",
      startDate: oneWeekFromNow.toISOString(),
      dueDate: oneMonthFromNow.toISOString(),
      status: "todo",
      createdAt: now.toISOString()
    },
    {
      id: generateId(),
      title: "Sostituzione sanitari bagno",
      description: "Rimozione vecchi sanitari e installazione nuovi componenti",
      category: "idraulica",
      dueDate: twoMonthsFromNow.toISOString(),
      status: "todo",
      createdAt: now.toISOString()
    },
    {
      id: generateId(),
      title: "Tinteggiatura pareti soggiorno",
      description: "Preparazione muri e pittura con colore a scelta",
      category: "finiture",
      startDate: now.toISOString(),
      dueDate: oneMonthFromNow.toISOString(),
      status: "inprogress",
      createdAt: now.toISOString()
    },
    {
      id: generateId(),
      title: "Montaggio mobili cucina",
      description: "Assemblaggio e posizionamento secondo progetto",
      category: "arredamento",
      startDate: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(), // una settimana fa
      dueDate: oneMonthFromNow.toISOString(),
      status: "done",
      createdAt: now.toISOString()
    }
  ];
};

// Category labels
export const CATEGORIES = [
  { id: 'elettrico', label: 'Impianto Elettrico', color: 'bg-category-elettrico' },
  { id: 'idraulica', label: 'Idraulica', color: 'bg-category-idraulica' },
  { id: 'muratura', label: 'Muratura', color: 'bg-category-muratura' },
  { id: 'finiture', label: 'Finiture', color: 'bg-category-finiture' },
  { id: 'arredamento', label: 'Arredamento', color: 'bg-category-arredamento' },
  { id: 'giardino', label: 'Giardino', color: 'bg-category-giardino' },
  { id: 'altro', label: 'Altro', color: 'bg-category-default' }
];

// Kanban columns
export const KANBAN_COLUMNS = [
  { id: 'todo', title: 'Da Fare', backgroundColor: 'todo-column' },
  { id: 'inprogress', title: 'In Corso', backgroundColor: 'inprogress-column' },
  { id: 'done', title: 'Completate', backgroundColor: 'done-column' }
];

// Format date to a readable string (es: 15 Maggio 2023)
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

// Check if a task is overdue
export const isTaskOverdue = (dueDate: string): boolean => {
  const now = new Date();
  const taskDueDate = new Date(dueDate);
  return taskDueDate < now;
};

// Sort tasks by due date (ascending)
export const sortTasksByDueDate = (tasks: Task[]): Task[] => {
  return [...tasks].sort((a, b) => {
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });
};
