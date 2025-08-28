
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Quote, QuoteStatus } from "@/types/quote";
import { QUOTE_CATEGORIES } from "@/utils/quoteUtils";
import { useQuoteContext } from "@/context/QuoteContext";
import { DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CalendarIcon, Upload } from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";

interface AddQuoteFormProps {
  editQuote?: Quote;
}

const AddQuoteForm: React.FC<AddQuoteFormProps> = ({ editQuote }) => {
  const { addQuote, updateQuote, uploadAttachment } = useQuoteContext();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Initialize form with default values or edit values
  const form = useForm({
    defaultValues: editQuote ? {
      provider_name: editQuote.provider_name,
      description: editQuote.description,
      category: editQuote.category,
      estimated_cost: editQuote.estimated_cost.toString(),
      actual_cost: editQuote.actual_cost ? editQuote.actual_cost.toString() : "",
      status: editQuote.status,
      notes: editQuote.notes || "",
      received_date: editQuote.received_date ? new Date(editQuote.received_date) : undefined,
      expiration_date: editQuote.expiration_date ? new Date(editQuote.expiration_date) : undefined
    } : {
      provider_name: "",
      description: "",
      category: "altro",
      estimated_cost: "",
      actual_cost: "",
      status: "da_richiedere" as QuoteStatus,
      notes: "",
      received_date: undefined,
      expiration_date: undefined
    }
  });

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      // Convert string costs to numbers
      const formattedData = {
        ...data,
        estimated_cost: parseFloat(data.estimated_cost) || 0,
        actual_cost: data.actual_cost ? parseFloat(data.actual_cost) : undefined,
        received_date: data.received_date ? data.received_date.toISOString() : undefined,
        expiration_date: data.expiration_date ? data.expiration_date.toISOString() : undefined
      };

      if (editQuote) {
        // Upload file if selected
        let filePath = editQuote.file_path;
        if (selectedFile) {
          filePath = await uploadAttachment(selectedFile, editQuote.id);
        }

        // Update quote
        await updateQuote(editQuote.id, {
          ...formattedData,
          file_path: filePath || undefined
        });
      } else {
        // Add new quote
        await addQuote(formattedData);
        
        // If there's a file to upload, we would need the quote ID first
        // This would need a different approach like returning the new quote ID
      }

      // Close dialog by clicking outside (no direct way to close from component)
      document.body.click(); // This simulates clicking outside to close the dialog
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  return (
    <DialogContent className="sm:max-w-[500px]">
      <DialogHeader>
        <DialogTitle>{editQuote ? "Modifica Preventivo" : "Nuovo Preventivo"}</DialogTitle>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="provider_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fornitore</FormLabel>
                <FormControl>
                  <Input placeholder="Nome fornitore" {...field} />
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
                    placeholder="Descrizione del preventivo"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleziona categoria" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {QUOTE_CATEGORIES.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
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
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleziona stato" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="da_richiedere">Da Richiedere</SelectItem>
                      <SelectItem value="in_attesa">In Attesa</SelectItem>
                      <SelectItem value="ricevuti">Ricevuti</SelectItem>
                      <SelectItem value="accettati">Accettati</SelectItem>
                      <SelectItem value="scartati">Scartati</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="estimated_cost"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Costo Stimato (€)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" min="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="actual_cost"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Costo Effettivo (€)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="Opzionale"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="received_date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Data Ricezione</FormLabel>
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
                            format(field.value, "PPP", { locale: it })
                          ) : (
                            <span>Seleziona data</span>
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
                        disabled={(date) =>
                          date > new Date() || date < new Date("1900-01-01")
                        }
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
              name="expiration_date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Data Scadenza</FormLabel>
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
                            format(field.value, "PPP", { locale: it })
                          ) : (
                            <span>Seleziona data</span>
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
                        disabled={(date) =>
                          date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Note</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Note aggiuntive"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormItem>
            <FormLabel>Allegato</FormLabel>
            <div className="flex items-center gap-2">
              <Input
                type="file"
                onChange={handleFileChange}
                className="flex-1"
              />
              {selectedFile && (
                <span className="text-sm text-muted-foreground">
                  {selectedFile.name}
                </span>
              )}
              {editQuote?.file_path && !selectedFile && (
                <a 
                  href={editQuote.file_path} 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-sm text-blue-500 hover:underline flex items-center"
                >
                  <Upload className="h-4 w-4 mr-1" />
                  File esistente
                </a>
              )}
            </div>
          </FormItem>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Salvando..." : editQuote ? "Aggiorna" : "Aggiungi"}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
};

export default AddQuoteForm;
