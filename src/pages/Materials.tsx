
import React from "react";
import Navbar from "@/components/Navbar";
import MaterialKanbanBoard from "@/components/MaterialKanbanBoard";
import MaterialFilter from "@/components/MaterialFilter";
import MaterialCostChart from "@/components/MaterialCostChart";
import { MaterialProvider } from "@/context/MaterialContext";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import AddMaterialForm from "@/components/AddMaterialForm";
import RefreshButton from "@/components/RefreshButton";

const Materials = () => {
  return (
    <MaterialProvider>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 container py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Gestione Materiali
              </h1>
              <p className="text-muted-foreground mt-1 max-w-3xl">
                Monitora tutti i materiali necessari per la ristrutturazione. Trascina le schede tra le colonne per aggiornare lo stato.
              </p>
            </div>
            
            <Dialog>
              <DialogTrigger asChild>
                <Button size="lg">
                  <Plus className="mr-2 h-4 w-4" />
                  Nuovo Materiale
                </Button>
              </DialogTrigger>
              <AddMaterialForm />
            </Dialog>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="md:col-span-3">
              <MaterialCostChart />
            </div>
          </div>
          
          <MaterialFilter />
          <MaterialKanbanBoard />
        </main>
        <RefreshButton />
      </div>
    </MaterialProvider>
  );
};

export default Materials;
