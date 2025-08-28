
import React, { useState } from "react";
import { useQuoteContext } from "@/context/QuoteContext";
import { getQuotesByStatus, QUOTE_COLUMNS, calculateTotalCostByStatus, formatCurrency } from "@/utils/quoteUtils";
import { QuoteStatus } from "@/types/quote";
import QuoteCard from "./QuoteCard";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

const QuoteKanbanBoard: React.FC = () => {
  const { filteredQuotes, updateQuoteStatus, isLoading } = useQuoteContext();
  const [draggingId, setDraggingId] = useState<string | null>(null);
  
  // Function to handle drag start
  const handleDragStart = (e: React.DragEvent, quoteId: string) => {
    setDraggingId(quoteId);
    e.dataTransfer.setData("text/plain", quoteId);
    
    // Add visual feedback
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "0.6";
    }
  };
  
  // Function to handle drag end
  const handleDragEnd = (e: React.DragEvent) => {
    setDraggingId(null);
    
    // Reset visual feedback
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "1";
    }
  };
  
  // Function to handle drag over
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    
    // Add visual feedback for drop area
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.backgroundColor = "rgba(0, 0, 0, 0.05)";
    }
  };
  
  // Function to handle drag leave
  const handleDragLeave = (e: React.DragEvent) => {
    // Reset visual feedback
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.backgroundColor = "";
    }
  };
  
  // Function to handle drop
  const handleDrop = (e: React.DragEvent, columnId: QuoteStatus) => {
    e.preventDefault();
    
    // Reset visual feedback
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.backgroundColor = "";
    }
    
    const quoteId = e.dataTransfer.getData("text/plain");
    
    if (quoteId) {
      updateQuoteStatus(quoteId, columnId);
      
      // Show toast notification
      toast.success(`Preventivo spostato in "${QUOTE_COLUMNS.find(col => col.id === columnId)?.title}"`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-2 text-lg">Caricamento preventivi...</span>
      </div>
    );
  }
  
  return (
    <div className="flex gap-4 overflow-x-auto pb-6 h-[calc(100vh-320px)]">
      {QUOTE_COLUMNS.map((column) => {
        // Filter quotes for this column
        const columnQuotes = getQuotesByStatus(filteredQuotes, column.id as QuoteStatus);
        // Calculate total cost for this column
        const totalCost = calculateTotalCostByStatus(filteredQuotes, column.id as QuoteStatus);
        
        return (
          <div
            key={column.id}
            className="min-w-[280px] w-[280px] flex flex-col bg-gray-50 p-4 rounded-lg border border-gray-200 shadow-sm"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, column.id as QuoteStatus)}
          >
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center">
                <h2 className="font-semibold text-lg">{column.title}</h2>
                <Badge variant="secondary" className="ml-2">{columnQuotes.length}</Badge>
              </div>
              <div className="text-sm bg-white/70 px-2 py-1 rounded-md">
                {formatCurrency(totalCost)}
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
              {columnQuotes.map((quote) => (
                <div
                  key={quote.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, quote.id)}
                  onDragEnd={handleDragEnd}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <QuoteCard 
                    quote={quote} 
                    showEditEmoji={column.id === "da_richiedere"}
                  />
                </div>
              ))}
              
              {columnQuotes.length === 0 && (
                <div className="flex items-center justify-center h-24 bg-white/50 rounded-md border border-dashed border-gray-300 text-gray-500">
                  <p className="text-sm">Nessun preventivo</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default QuoteKanbanBoard;
