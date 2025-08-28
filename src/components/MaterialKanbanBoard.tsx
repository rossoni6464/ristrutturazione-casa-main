
import React, { useState } from "react";
import { useMaterialContext } from "@/context/MaterialContext";
import { getMaterialsByStatus, MATERIAL_COLUMNS, calculateTotalCostByStatus, formatCurrency } from "@/utils/materialUtils";
import { MaterialStatus } from "@/types/material";
import MaterialCard from "./MaterialCard";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

const MaterialKanbanBoard: React.FC = () => {
  const { filteredMaterials, updateMaterialStatus, isLoading } = useMaterialContext();
  const [draggingId, setDraggingId] = useState<string | null>(null);
  
  // Funzione per gestire l'inizio del trascinamento
  const handleDragStart = (e: React.DragEvent, materialId: string) => {
    setDraggingId(materialId);
    e.dataTransfer.setData("text/plain", materialId);
    
    // Aggiungi feedback visivo
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "0.6";
    }
  };
  
  // Funzione per gestire la fine del trascinamento
  const handleDragEnd = (e: React.DragEvent) => {
    setDraggingId(null);
    
    // Resetta il feedback visivo
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "1";
    }
  };
  
  // Funzione per gestire il trascinamento sopra
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    
    // Aggiungi feedback visivo per l'area di rilascio
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.backgroundColor = "rgba(0, 0, 0, 0.05)";
    }
  };
  
  // Funzione per gestire l'uscita dal trascinamento
  const handleDragLeave = (e: React.DragEvent) => {
    // Resetta il feedback visivo
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.backgroundColor = "";
    }
  };
  
  // Funzione per gestire il rilascio
  const handleDrop = (e: React.DragEvent, columnId: MaterialStatus) => {
    e.preventDefault();
    
    // Resetta il feedback visivo
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.backgroundColor = "";
    }
    
    const materialId = e.dataTransfer.getData("text/plain");
    
    if (materialId) {
      updateMaterialStatus(materialId, columnId);
      
      // Mostra notifica toast
      toast.success(`Materiale spostato in "${MATERIAL_COLUMNS.find(col => col.id === columnId)?.title}"`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-2 text-lg">Caricamento materiali...</span>
      </div>
    );
  }
  
  return (
    <div className="flex flex-1 gap-4 overflow-x-auto p-1 pb-4">
      {MATERIAL_COLUMNS.map((column) => {
        // Filtra materiali per questa colonna
        const columnMaterials = getMaterialsByStatus(filteredMaterials, column.id as MaterialStatus);
        // Calcola il costo totale per questa colonna
        const totalCost = calculateTotalCostByStatus(filteredMaterials, column.id as MaterialStatus);
        
        return (
          <div
            key={column.id}
            className={`kanban-column flex-shrink-0 md:flex-shrink ${column.backgroundColor}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, column.id as MaterialStatus)}
          >
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center">
                <h2 className="font-semibold text-lg">{column.title}</h2>
                <Badge variant="secondary" className="ml-2">{columnMaterials.length}</Badge>
              </div>
              <div className="text-sm bg-white/70 px-2 py-1 rounded-md">
                {formatCurrency(totalCost)}
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-3">
              {columnMaterials.map((material) => (
                <div
                  key={material.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, material.id)}
                  onDragEnd={handleDragEnd}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <MaterialCard material={material} />
                </div>
              ))}
              
              {columnMaterials.length === 0 && (
                <div className="flex items-center justify-center h-24 bg-white/50 rounded-md border border-dashed border-gray-300 text-gray-500">
                  <p className="text-sm">Nessun materiale</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MaterialKanbanBoard;
