
import React from "react";
import { QuoteProvider } from "@/context/QuoteContext";
import Navbar from "@/components/Navbar";
import QuoteFilter from "@/components/QuoteFilter";
import QuoteKanbanBoard from "@/components/QuoteKanbanBoard";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import AddQuoteForm from "@/components/AddQuoteForm";
import QuoteCostChart from "@/components/QuoteCostChart";
import RefreshButton from "@/components/RefreshButton";

const Base: React.FC = () => {
  return (
    <QuoteProvider>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container py-6">
          <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Preventivi</h1>
              <p className="text-muted-foreground">
                Gestisci i preventivi tramite una dashboard Kanban
              </p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button size="lg" className="whitespace-nowrap">
                  <PlusCircle className="mr-2 h-5 w-5" />
                  Nuovo Preventivo
                </Button>
              </DialogTrigger>
              <AddQuoteForm />
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="md:col-span-3">
              <QuoteCostChart />
            </div>
          </div>

          <div className="mb-6">
            <QuoteFilter />
          </div>

          {/* Kanban Board */}
          <QuoteKanbanBoard />
        </main>
        <RefreshButton />
      </div>
    </QuoteProvider>
  );
};

export default Base;
