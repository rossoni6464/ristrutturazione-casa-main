
import React, { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { Task, CategoryType, TaskStatus } from "@/types/task";
import { supabase } from "@/integrations/supabase/client";

interface TaskContextType {
  tasks: Task[];
  addTask: (task: Omit<Task, "id" | "createdAt">) => void;
  updateTask: (id: string, updatedTask: Partial<Task>) => void;
  updateTaskStatus: (id: string, newStatus: TaskStatus) => void;
  deleteTask: (id: string) => void;
  filteredTasks: Task[];
  activeFilters: {
    category: CategoryType | null;
    status: TaskStatus | null;
    searchTerm: string;
  };
  setFilter: (type: "category" | "status" | "searchTerm", value: any) => void;
  clearFilters: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const useTaskContext = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error("useTaskContext deve essere usato all'interno di un TaskProvider");
  }
  return context;
};

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilters, setActiveFilters] = useState({
    category: null as CategoryType | null,
    status: null as TaskStatus | null,
    searchTerm: "",
  });

  // Funzione per caricare le attività da Supabase
  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      // Trasforma i dati dal formato del database al formato dell'applicazione
      const formattedData = data.map(item => ({
        id: item.id,
        title: item.title,
        description: item.description || "",
        category: item.category as CategoryType,
        startDate: item.start_date,
        dueDate: item.due_date,
        status: item.status as TaskStatus,
        createdAt: item.created_at
      }));

      setTasks(formattedData);
    } catch (error) {
      console.error("Errore nel caricamento delle attività:", error);
      toast.error("Non è stato possibile caricare le attività");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Check authentication and load tasks
    const checkAuth = async () => {
      const { data } = await supabase.auth.getSession();
      setIsAuthenticated(!!data.session);
      
      if (data.session) {
        fetchTasks();
      } else {
        setTasks([]);
        setIsLoading(false);
      }
    };

    checkAuth();

    // Listen for authentication changes
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session);
      
      if (session) {
        fetchTasks();
      } else {
        // Logout - clear tasks
        setTasks([]);
        setIsLoading(false);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const addTask = async (task: Omit<Task, "id" | "createdAt">) => {
    if (!isAuthenticated) {
      toast.error("Devi effettuare l'accesso per aggiungere attività");
      return;
    }

    try {
      // Ottieni l'ID utente corrente
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        throw new Error("Utente non autenticato");
      }

      // Converti i dati al formato del database
      const dbTask = {
        title: task.title,
        description: task.description,
        category: task.category,
        start_date: task.startDate,
        due_date: task.dueDate,
        status: task.status,
        user_id: userData.user.id
      };

      const { data, error } = await supabase
        .from('tasks')
        .insert(dbTask)
        .select()
        .single();

      if (error) {
        throw error;
      }

      // Trasforma il risultato dal database al formato dell'applicazione
      const newTask: Task = {
        id: data.id,
        title: data.title,
        description: data.description || "",
        category: data.category as CategoryType,
        startDate: data.start_date,
        dueDate: data.due_date,
        status: data.status as TaskStatus,
        createdAt: data.created_at
      };

      setTasks((prevTasks) => [newTask, ...prevTasks]);
      toast.success("Attività aggiunta con successo!");
    } catch (error) {
      console.error("Errore nell'aggiunta dell'attività:", error);
      toast.error("Non è stato possibile aggiungere l'attività");
    }
  };

  const updateTask = async (id: string, updatedTask: Partial<Task>) => {
    if (!isAuthenticated) {
      toast.error("Devi effettuare l'accesso per aggiornare attività");
      return;
    }

    try {
      // Converti i dati al formato del database
      const dbTask: Record<string, any> = {};
      
      if (updatedTask.title !== undefined) dbTask.title = updatedTask.title;
      if (updatedTask.description !== undefined) dbTask.description = updatedTask.description;
      if (updatedTask.category !== undefined) dbTask.category = updatedTask.category;
      if (updatedTask.startDate !== undefined) dbTask.start_date = updatedTask.startDate;
      if (updatedTask.dueDate !== undefined) dbTask.due_date = updatedTask.dueDate;
      if (updatedTask.status !== undefined) dbTask.status = updatedTask.status;
      
      // Aggiorna sempre updated_at
      dbTask.updated_at = new Date().toISOString();

      const { error } = await supabase
        .from('tasks')
        .update(dbTask)
        .eq('id', id);

      if (error) {
        throw error;
      }

      // Aggiorna lo stato locale
      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task.id === id ? { ...task, ...updatedTask } : task
        )
      );
      toast.success("Attività aggiornata con successo!");
    } catch (error) {
      console.error("Errore nell'aggiornamento dell'attività:", error);
      toast.error("Non è stato possibile aggiornare l'attività");
    }
  };

  const updateTaskStatus = async (id: string, newStatus: TaskStatus) => {
    if (!isAuthenticated) {
      toast.error("Devi effettuare l'accesso per aggiornare lo stato");
      return;
    }

    try {
      const { error } = await supabase
        .from('tasks')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) {
        throw error;
      }

      // Aggiorna lo stato locale
      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task.id === id ? { ...task, status: newStatus } : task
        )
      );
      toast.success("Stato attività aggiornato!");
    } catch (error) {
      console.error("Errore nell'aggiornamento dello stato dell'attività:", error);
      toast.error("Non è stato possibile aggiornare lo stato dell'attività");
    }
  };

  const deleteTask = async (id: string) => {
    if (!isAuthenticated) {
      toast.error("Devi effettuare l'accesso per eliminare attività");
      return;
    }

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (error) {
        throw error;
      }

      // Aggiorna lo stato locale
      setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
      toast.success("Attività eliminata con successo!");
    } catch (error) {
      console.error("Errore nell'eliminazione dell'attività:", error);
      toast.error("Non è stato possibile eliminare l'attività");
    }
  };

  const setFilter = (
    type: "category" | "status" | "searchTerm",
    value: any
  ) => {
    setActiveFilters((prev) => ({
      ...prev,
      [type]: value,
    }));
  };

  const clearFilters = () => {
    setActiveFilters({
      category: null,
      status: null,
      searchTerm: "",
    });
  };

  // Apply filters to tasks
  const filteredTasks = tasks.filter((task) => {
    // Filter by category
    if (activeFilters.category && task.category !== activeFilters.category) {
      return false;
    }

    // Filter by status
    if (activeFilters.status && task.status !== activeFilters.status) {
      return false;
    }

    // Filter by search term
    if (activeFilters.searchTerm) {
      const searchTermLower = activeFilters.searchTerm.toLowerCase();
      return (
        task.title.toLowerCase().includes(searchTermLower) ||
        task.description.toLowerCase().includes(searchTermLower)
      );
    }

    return true;
  });

  return (
    <TaskContext.Provider
      value={{
        tasks,
        addTask,
        updateTask,
        updateTaskStatus,
        deleteTask,
        filteredTasks,
        activeFilters,
        setFilter,
        clearFilters,
        isAuthenticated,
        isLoading
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};
