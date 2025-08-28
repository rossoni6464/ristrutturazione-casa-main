
import React, { useState } from "react";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { Trash2, Edit, Calendar, ArrowRight, PlayCircle } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Task } from "@/types/task";
import { CATEGORIES, formatDate, isTaskOverdue } from "@/utils/taskUtils";
import { useTaskContext } from "@/context/TaskContext";
import AddTaskForm from "./AddTaskForm";

interface TaskCardProps {
  task: Task;
}

const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
  const { deleteTask } = useTaskContext();
  const [showFullDescription, setShowFullDescription] = useState(false);
  
  // Find category information
  const category = CATEGORIES.find(cat => cat.id === task.category);
  
  // Check if task is overdue
  const overdue = isTaskOverdue(task.dueDate);
  
  // Format the description to be short if needed
  const description = task.description;
  const isLongDescription = description.length > 100;
  const displayDescription = showFullDescription 
    ? description
    : isLongDescription 
      ? `${description.substring(0, 100)}...` 
      : description;
  
  return (
    <Card 
      className="card-shadow w-full mb-3 animate-scale-in hover:translate-y-[-2px] transition-transform duration-200"
    >
      <CardHeader className="pb-2 pt-4 px-4">
        <div className="flex justify-between items-start gap-2">
          <Badge 
            variant="outline" 
            className={`${category?.color} text-white capitalize px-2 py-1`}
          >
            {category?.label || task.category}
          </Badge>
          
          <div className="flex items-center gap-1">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7">
                  <Edit className="h-4 w-4" />
                  <span className="sr-only">Modifica</span>
                </Button>
              </DialogTrigger>
              <AddTaskForm taskToEdit={task} />
            </Dialog>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7">
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Elimina</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Sei sicuro?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Questa azione eliminerà permanentemente l'attività "{task.title}".
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annulla</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteTask(task.id)}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Elimina
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
        
        <h3 className="text-lg font-semibold mt-2 mb-1 text-left">{task.title}</h3>
      </CardHeader>
      
      <CardContent className="px-4 py-2">
        <p className="text-sm text-muted-foreground text-left">
          {displayDescription}
          {isLongDescription && (
            <button
              onClick={() => setShowFullDescription(!showFullDescription)}
              className="ml-1 text-primary hover:underline text-xs"
            >
              {showFullDescription ? "Mostra meno" : "Leggi tutto"}
            </button>
          )}
        </p>
      </CardContent>
      
      <CardFooter className="px-4 py-3 border-t flex flex-col space-y-2">
        {task.startDate && (
          <div className="flex items-center w-full">
            <PlayCircle className="h-4 w-4 mr-1 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              Inizio: {formatDate(task.startDate)}
            </span>
          </div>
        )}
        <div className="flex items-center w-full">
          <Calendar className="h-4 w-4 mr-1 text-muted-foreground" />
          <span 
            className={`text-xs ${overdue ? 'text-destructive font-medium' : 'text-muted-foreground'}`}
          >
            {overdue ? 'Scaduta: ' : 'Scadenza: '}
            {formatDate(task.dueDate)}
          </span>
        </div>
      </CardFooter>
    </Card>
  );
};

export default TaskCard;
