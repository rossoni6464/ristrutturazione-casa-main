
import React, { useState } from "react";
import { useTaskContext } from "@/context/TaskContext";
import { getTasksByStatus, KANBAN_COLUMNS } from "@/utils/taskUtils";
import { TaskStatus } from "@/types/task";
import TaskCard from "./TaskCard";
import { toast } from "sonner";

const KanbanBoard: React.FC = () => {
  const { filteredTasks, updateTaskStatus } = useTaskContext();
  const [draggingId, setDraggingId] = useState<string | null>(null);
  
  // Function to handle drag start
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggingId(taskId);
    e.dataTransfer.setData("text/plain", taskId);
    
    // Add some visual feedback
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "0.6";
    }
  };
  
  // Function to handle drag end
  const handleDragEnd = (e: React.DragEvent) => {
    setDraggingId(null);
    
    // Reset the visual feedback
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "1";
    }
  };
  
  // Function to handle drag over
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    
    // Add some visual feedback for the drop area
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.backgroundColor = "rgba(0, 0, 0, 0.05)";
    }
  };
  
  // Function to handle drag leave
  const handleDragLeave = (e: React.DragEvent) => {
    // Reset the visual feedback
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.backgroundColor = "";
    }
  };
  
  // Function to handle drop
  const handleDrop = (e: React.DragEvent, columnId: TaskStatus) => {
    e.preventDefault();
    
    // Reset the visual feedback
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.backgroundColor = "";
    }
    
    const taskId = e.dataTransfer.getData("text/plain");
    
    if (taskId) {
      updateTaskStatus(taskId, columnId);
      
      // Show toast notification
      toast.success(`Attività spostata in "${KANBAN_COLUMNS.find(col => col.id === columnId)?.title}"`);
    }
  };
  
  return (
    <div className="flex flex-1 gap-4 overflow-x-auto p-1 pb-4">
      {KANBAN_COLUMNS.map((column) => {
        // Filter tasks for this column
        const columnTasks = getTasksByStatus(filteredTasks, column.id as TaskStatus);
        
        return (
          <div
            key={column.id}
            className={`kanban-column ${column.backgroundColor}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, column.id as TaskStatus)}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-lg">{column.title}</h2>
              <span className="text-sm bg-white/50 px-2 py-0.5 rounded-full">
                {columnTasks.length}
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              {columnTasks.map((task) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task.id)}
                  onDragEnd={handleDragEnd}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <TaskCard task={task} />
                </div>
              ))}
              
              {columnTasks.length === 0 && (
                <div className="flex items-center justify-center h-24 bg-white/50 rounded-md border border-dashed border-gray-300 text-gray-500">
                  <p className="text-sm">Nessuna attività</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KanbanBoard;
