import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { GastoInsert } from "@/types/gasto";

const gastoSchema = z.object({
  beneficiario: z.string().min(1, "Beneficiario è obbligatorio"),
  datpagamento: z.string().min(1, "Data pagamento è obbligatoria"),
  nfattura: z.string().optional(),
  datfattura: z.string().optional(),
  importo: z.number().min(0, "Importo deve essere maggiore di 0"),
  tipopagamento: z.string().min(1, "Tipo pagamento è obbligatorio"),
  bancapagato: z.string().optional(),
});

type GastoFormData = z.infer<typeof gastoSchema>;

interface AddGastoFormProps {
  onGastoAdded: () => void;
}

const AddGastoForm: React.FC<AddGastoFormProps> = ({ onGastoAdded }) => {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<GastoFormData>({
    resolver: zodResolver(gastoSchema),
    defaultValues: {
      beneficiario: "",
      datpagamento: "",
      nfattura: "",
      datfattura: "",
      importo: 0,
      tipopagamento: "",
      bancapagato: "",
    },
  });

  const onSubmit = async (data: GastoFormData) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Errore",
          description: "Devi essere autenticato per aggiungere un pagamento",
          variant: "destructive",
        });
        return;
      }

      const gastoData: GastoInsert = {
        user_id: user.id,
        beneficiario: data.beneficiario,
        datpagamento: data.datpagamento,
        importo: data.importo,
        tipopagamento: data.tipopagamento,
        nfattura: data.nfattura,
        datfattura: data.datfattura,
        bancapagato: data.bancapagato,
      };

      const { error } = await supabase
        .from('gasto')
        .insert([gastoData]);

      if (error) {
        throw error;
      }

      toast({
        title: "Successo",
        description: "Pagamento aggiunto con successo",
      });

      form.reset();
      setOpen(false);
      onGastoAdded();
    } catch (error) {
      console.error('Error adding gasto:', error);
      toast({
        title: "Errore",
        description: "Errore nell'aggiungere il pagamento",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="mb-6">
          <Plus className="mr-2 h-4 w-4" />
          Aggiungi Nuovo Pagamento
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Aggiungi Nuovo Pagamento</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="beneficiario"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Beneficiario</FormLabel>
                    <FormControl>
                      <Input placeholder="Nome beneficiario" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="datpagamento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data Pagamento</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="nfattura"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Numero Fattura</FormLabel>
                    <FormControl>
                      <Input placeholder="Numero fattura (opzionale)" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="datfattura"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data Fattura</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="importo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Importo</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.01" 
                        placeholder="0.00" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="tipopagamento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo Pagamento</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleziona tipo pagamento" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="bonifico">Bonifico</SelectItem>
                        <SelectItem value="bonifico-ristrut">Bonifico-Ristrut</SelectItem>
                        <SelectItem value="carta_credito">Carta di Credito</SelectItem>
                        <SelectItem value="contanti">Contanti</SelectItem>
                        <SelectItem value="assegno">Assegno</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="bancapagato"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Banca Pagato</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome banca (opzionale)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Annulla
              </Button>
              <Button type="submit">
                Aggiungi Pagamento
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AddGastoForm;