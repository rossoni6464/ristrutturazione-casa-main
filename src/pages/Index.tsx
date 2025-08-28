
import React from "react";
import Navbar from "@/components/Navbar";
import KanbanBoard from "@/components/KanbanBoard";
import TaskFilter from "@/components/TaskFilter";
import TaskCostChart from "@/components/TaskCostChart";
import { TaskProvider } from "@/context/TaskContext";
import RefreshButton from "@/components/RefreshButton";

const Index = () => {
  return (
    <TaskProvider>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 container py-6">
          <h1 className="text-3xl font-bold tracking-tight mb-6">
            La Tua Checklist di Ristrutturazione
          </h1>
          <p className="text-muted-foreground mb-8 max-w-3xl">
            Organizza e monitora tutte le attività necessarie per la ristrutturazione della tua casa. 
            Trascina le schede tra le colonne per aggiornare lo stato dei lavori.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="md:col-span-3">
              <TaskCostChart />
            </div>
          </div>
          
          <TaskFilter />
          <KanbanBoard />
        </main>
        <RefreshButton />
      </div>
    </TaskProvider>
  );
};

export default Index;
