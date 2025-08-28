import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { Gasto, GastoUpdate } from "@/types/gasto";
import { Upload, FileText } from "lucide-react";

const editGastoSchema = z.object({
  beneficiario: z.string().min(1, "Beneficiario è obbligatorio"),
  datpagamento: z.string().min(1, "Data pagamento è obbligatoria"),
  nfattura: z.string().optional(),
  datfattura: z.string().optional(),
  importo: z.number().min(0, "Importo deve essere maggiore di 0"),
  tipopagamento: z.string().min(1, "Tipo pagamento è obbligatorio"),
  bancapagato: z.string().optional(),
});

type EditGastoFormData = z.infer<typeof editGastoSchema>;

interface EditGastoFormProps {
  gasto: Gasto;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGastoUpdated: () => void;
}

const EditGastoForm: React.FC<EditGastoFormProps> = ({ 
  gasto, 
  open, 
  onOpenChange, 
  onGastoUpdated 
}) => {
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const form = useForm<EditGastoFormData>({
    resolver: zodResolver(editGastoSchema),
    defaultValues: {
      beneficiario: gasto.beneficiario,
      datpagamento: gasto.datpagamento,
      nfattura: gasto.nfattura || "",
      datfattura: gasto.datfattura || "",
      importo: gasto.importo,
      tipopagamento: gasto.tipopagamento,
      bancapagato: gasto.bancapagato || "",
    },
  });

  const onSubmit = async (data: EditGastoFormData) => {
    try {
      const updateData: GastoUpdate = {
        beneficiario: data.beneficiario,
        datpagamento: data.datpagamento,
        importo: data.importo,
        tipopagamento: data.tipopagamento,
        nfattura: data.nfattura || null,
        datfattura: data.datfattura || null,
        bancapagato: data.bancapagato || null,
      };

      const { error } = await supabase
        .from('gasto')
        .update(updateData)
        .eq('id', gasto.id);

      if (error) {
        throw error;
      }

      toast({
        title: "Successo",
        description: "Pagamento aggiornato con successo",
      });

      onOpenChange(false);
      onGastoUpdated();
    } catch (error) {
      console.error('Error updating gasto:', error);
      toast({
        title: "Errore",
        description: "Errore nell'aggiornare il pagamento",
        variant: "destructive",
      });
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Utente non autenticato");

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${gasto.id}_${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('gasto-files')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { error: updateError } = await supabase
        .from('gasto')
        .update({ file_path: fileName })
        .eq('id', gasto.id);

      if (updateError) throw updateError;

      toast({
        title: "Successo",
        description: "File caricato con successo",
      });

      onGastoUpdated();
    } catch (error) {
      console.error('Error uploading file:', error);
      toast({
        title: "Errore",
        description: "Errore nel caricamento del file",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Modifica Pagamento</DialogTitle>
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
                    <Select onValueChange={field.onChange} value={field.value}>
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

            <div className="space-y-2">
              <label className="text-sm font-medium">File Allegato</label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploading}
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {uploading ? "Caricamento..." : "Carica File"}
                </Button>
                {gasto.file_path && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const { data } = supabase.storage
                        .from('gasto-files')
                        .getPublicUrl(gasto.file_path!);
                      window.open(data.publicUrl, '_blank');
                    }}
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    Visualizza File
                  </Button>
                )}
              </div>
              <input
                id="file-upload"
                type="file"
                className="hidden"
                onChange={handleFileUpload}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annulla
              </Button>
              <Button type="submit">
                Salva Modifiche
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EditGastoForm;