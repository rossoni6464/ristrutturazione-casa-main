
import React from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

const RefreshButton = () => {
  const { toast } = useToast();

  const handleRefresh = () => {
    toast({
      title: "Aggiornamento",
      description: "La pagina si sta aggiornando...",
      duration: 1500,
    });
    window.location.reload();
  };

  return (
    <Button
      variant="outline"
      size="icon"
      className="rounded-full fixed bottom-6 right-6 shadow-md z-10 hover:bg-primary hover:text-primary-foreground"
      onClick={handleRefresh}
      title="Aggiorna pagina"
    >
      <RefreshCw className="h-5 w-5" />
      <span className="sr-only">Aggiorna pagina</span>
    </Button>
  );
};

export default RefreshButton;
