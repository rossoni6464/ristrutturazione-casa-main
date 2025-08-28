
import React, { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CalendarIcon, Euro } from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Material, MaterialCategory, MaterialStatus } from "@/types/material";
import { MATERIAL_CATEGORIES, MATERIAL_COLUMNS } from "@/utils/materialUtils";
import { useMaterialContext } from "@/context/MaterialContext";

interface AddMaterialFormProps {
  materialToEdit?: Material;
}

const formSchema = z.object({
  name: z.string().min(3, { message: "Il nome deve essere di almeno 3 caratteri" }),
  description: z.string().min(5, { message: "La descrizione deve essere di almeno 5 caratteri" }),
  category: z.string().min(1, { message: "Seleziona una categoria" }),
  quantityNeeded: z.coerce.number().min(1, { message: "La quantità deve essere almeno 1" }),
  quantityPurchased: z.coerce.number().min(0, { message: "La quantità non può essere negativa" }),
  estimatedCost: z.coerce.number().min(0, { message: "Il costo non può essere negativo" }),
  actualCost: z.coerce.number().min(0, { message: "Il costo non può essere negativo" }).optional(),
  expectedDeliveryDate: z.date().optional(),
  actualDeliveryDate: z.date().optional(),
  status: z.string().min(1, { message: "Seleziona uno stato" }),
});

const AddMaterialForm: React.FC<AddMaterialFormProps> = ({ materialToEdit }) => {
  const { addMaterial, updateMaterial } = useMaterialContext();
  const isEditing = !!materialToEdit;

  // Inizializza il form con valori predefiniti o valori dal materiale da modificare
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: materialToEdit?.name || "",
      description: materialToEdit?.description || "",
      category: materialToEdit?.category || "",
      quantityNeeded: materialToEdit?.quantityNeeded || 1,
      quantityPurchased: materialToEdit?.quantityPurchased || 0,
      estimatedCost: materialToEdit?.estimatedCost || 0,
      actualCost: materialToEdit?.actualCost || undefined,
      expectedDeliveryDate: materialToEdit?.expectedDeliveryDate ? new Date(materialToEdit.expectedDeliveryDate) : undefined,
      actualDeliveryDate: materialToEdit?.actualDeliveryDate ? new Date(materialToEdit.actualDeliveryDate) : undefined,
      status: materialToEdit?.status || "da-acquistare",
    },
  });

  // Aggiorna il form quando materialToEdit cambia
  useEffect(() => {
    if (materialToEdit) {
      form.reset({
        name: materialToEdit.name,
        description: materialToEdit.description,
        category: materialToEdit.category,
        quantityNeeded: materialToEdit.quantityNeeded,
        quantityPurchased: materialToEdit.quantityPurchased,
        estimatedCost: materialToEdit.estimatedCost,
        actualCost: materialToEdit.actualCost,
        expectedDeliveryDate: materialToEdit.expectedDeliveryDate ? new Date(materialToEdit.expectedDeliveryDate) : undefined,
        actualDeliveryDate: materialToEdit.actualDeliveryDate ? new Date(materialToEdit.actualDeliveryDate) : undefined,
        status: materialToEdit.status,
      });
    }
  }, [materialToEdit, form]);

  function onSubmit(data: z.infer<typeof formSchema>) {
    if (isEditing && materialToEdit) {
      updateMaterial(materialToEdit.id, {
        name: data.name,
        description: data.description,
        category: data.category as MaterialCategory,
        quantityNeeded: data.quantityNeeded,
        quantityPurchased: data.quantityPurchased,
        estimatedCost: data.estimatedCost,
        actualCost: data.actualCost,
        expectedDeliveryDate: data.expectedDeliveryDate ? data.expectedDeliveryDate.toISOString() : undefined,
        actualDeliveryDate: data.actualDeliveryDate ? data.actualDeliveryDate.toISOString() : undefined,
        status: data.status as MaterialStatus,
      });
    } else {
      addMaterial({
        name: data.name,
        description: data.description,
        category: data.category as MaterialCategory,
        quantityNeeded: data.quantityNeeded,
        quantityPurchased: data.quantityPurchased,
        estimatedCost: data.estimatedCost,
        actualCost: data.actualCost,
        expectedDeliveryDate: data.expectedDeliveryDate ? data.expectedDeliveryDate.toISOString() : undefined,
        actualDeliveryDate: data.actualDeliveryDate ? data.actualDeliveryDate.toISOString() : undefined,
        status: data.status as MaterialStatus,
      });
    }
    
    // Resetta il form
    form.reset();
  }

  return (
    <DialogContent className="sm:max-w-[550px]">
      <DialogHeader>
        <DialogTitle>
          {isEditing ? "Modifica Materiale" : "Aggiungi Nuovo Materiale"}
        </DialogTitle>
        <DialogDescription>
          {isEditing 
            ? "Modifica i dettagli del materiale selezionato." 
            : "Inserisci le informazioni sul nuovo materiale da acquistare o monitorare."}
        </DialogDescription>
      </DialogHeader>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome Materiale</FormLabel>
                <FormControl>
                  <Input placeholder="Es. Piastrelle bagno" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descrizione</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Es. Dimensioni 30x60 cm, colore grigio..."
                    className="resize-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleziona categoria" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {MATERIAL_CATEGORIES.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          <div className="flex items-center">
                            <div className={`w-3 h-3 rounded-full ${category.color} mr-2`} />
                            {category.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Stato</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleziona stato" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {MATERIAL_COLUMNS.map((column) => (
                        <SelectItem key={column.id} value={column.id}>
                          {column.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="quantityNeeded"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantità Necessaria</FormLabel>
                  <FormControl>
                    <Input type="number" min="1" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="quantityPurchased"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantità Acquistata</FormLabel>
                  <FormControl>
                    <Input type="number" min="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="estimatedCost"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Costo Stimato (€)</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="number" min="0" step="0.01" className="pl-9" {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          
          <FormField
            control={form.control}
            name="actualCost"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Costo Effettivo (€) (opzionale)</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      type="number" 
                      min="0" 
                      step="0.01" 
                      className="pl-9" 
                      value={field.value === undefined ? "" : field.value}
                      onChange={e => {
                        const value = e.target.value === "" ? undefined : parseFloat(e.target.value);
                        field.onChange(value);
                      }}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="expectedDeliveryDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Data di Consegna Prevista</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={`w-full pl-3 text-left font-normal ${
                            !field.value && "text-muted-foreground"
                          }`}
                        >
                          {field.value ? (
                            format(field.value, "dd MMMM yyyy", { locale: it })
                          ) : (
                            <span>Seleziona una data</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="actualDeliveryDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Data di Consegna Effettiva</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={`w-full pl-3 text-left font-normal ${
                            !field.value && "text-muted-foreground"
                          }`}
                        >
                          {field.value ? (
                            format(field.value, "dd MMMM yyyy", { locale: it })
                          ) : (
                            <span>Seleziona una data</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          
          <DialogFooter className="mt-6">
            <DialogClose asChild>
              <Button type="button" variant="outline">Annulla</Button>
            </DialogClose>
            <Button type="submit">{isEditing ? "Aggiorna" : "Aggiungi"}</Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
};

export default AddMaterialForm;
