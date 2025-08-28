
import React, { createContext, useContext, useState, useEffect } from "react";
import { Quote, QuoteStatus } from "@/types/quote";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface QuoteContextProps {
  quotes: Quote[];
  filteredQuotes: Quote[];
  isLoading: boolean;
  error: string | null;
  categoryFilter: string;
  statusFilter: string;
  setCategoryFilter: (category: string) => void;
  setStatusFilter: (status: string) => void;
  addQuote: (quote: Omit<Quote, "id" | "created_at" | "updated_at" | "user_id">) => Promise<void>;
  updateQuote: (id: string, updates: Partial<Quote>) => Promise<void>;
  updateQuoteStatus: (id: string, status: QuoteStatus) => Promise<void>;
  deleteQuote: (id: string) => Promise<void>;
  uploadAttachment: (file: File, quoteId: string) => Promise<string | null>;
}

const QuoteContext = createContext<QuoteContextProps | undefined>(undefined);

export const QuoteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [filteredQuotes, setFilteredQuotes] = useState<Quote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Fetch quotes from Supabase
  const fetchQuotes = async () => {
    setIsLoading(true);
    try {
      const { data: session } = await supabase.auth.getSession();
      
      if (!session.session) {
        setQuotes([]);
        setFilteredQuotes([]);
        setIsLoading(false);
        return;
      }
      
      const { data, error } = await supabase
        .from("quotes")
        .select("*")
        .order("updated_at", { ascending: false });
      
      if (error) throw error;
      
      // Ensure the data conforms to the QuoteStatus type
      const typedData = data?.map(item => ({
        ...item,
        status: item.status as QuoteStatus
      })) || [];
      
      setQuotes(typedData);
      setFilteredQuotes(typedData);
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "Errore durante il caricamento dei preventivi";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchQuotes();
    
    // Subscribe to realtime changes
    const quoteChanges = supabase
      .channel('public:quotes')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'quotes' 
      }, () => {
        fetchQuotes();
      })
      .subscribe();
      
    return () => {
      supabase.removeChannel(quoteChanges);
    };
  }, []);

  // Filter quotes based on category and status
  useEffect(() => {
    let filtered = [...quotes];
    
    if (categoryFilter && categoryFilter !== "all") {
      filtered = filtered.filter(quote => quote.category === categoryFilter);
    }
    
    if (statusFilter && statusFilter !== "all") {
      filtered = filtered.filter(quote => quote.status === statusFilter);
    }
    
    setFilteredQuotes(filtered);
  }, [quotes, categoryFilter, statusFilter]);

  // Add a new quote
  const addQuote = async (quote: Omit<Quote, "id" | "created_at" | "updated_at" | "user_id">) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      
      if (!userData.user) {
        throw new Error("Utente non autenticato");
      }
      
      const { data, error } = await supabase
        .from("quotes")
        .insert({
          ...quote,
          user_id: userData.user.id
        })
        .select();
      
      if (error) throw error;
      
      toast.success("Preventivo aggiunto con successo");
      return;
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "Errore durante l'aggiunta del preventivo";
      setError(errorMessage);
      toast.error(errorMessage);
      throw e;
    }
  };

  // Update a quote
  const updateQuote = async (id: string, updates: Partial<Quote>) => {
    try {
      const { error } = await supabase
        .from("quotes")
        .update(updates)
        .eq("id", id);
      
      if (error) throw error;
      
      toast.success("Preventivo aggiornato con successo");
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "Errore durante l'aggiornamento del preventivo";
      setError(errorMessage);
      toast.error(errorMessage);
      throw e;
    }
  };

  // Update quote status (for drag-and-drop)
  const updateQuoteStatus = async (id: string, status: QuoteStatus) => {
    try {
      const { error } = await supabase
        .from("quotes")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", id);
      
      if (error) throw error;

      // Update local state for immediate UI update
      setQuotes(prevQuotes => 
        prevQuotes.map(quote => 
          quote.id === id ? { ...quote, status, updated_at: new Date().toISOString() } : quote
        )
      );
      
      toast.success(`Stato preventivo aggiornato: ${status.replace('_', ' ')}`);
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "Errore durante l'aggiornamento dello stato";
      setError(errorMessage);
      toast.error(errorMessage);
      throw e;
    }
  };

  // Delete a quote
  const deleteQuote = async (id: string) => {
    try {
      const { error } = await supabase
        .from("quotes")
        .delete()
        .eq("id", id);
      
      if (error) throw error;
      
      // If quote has attachment, delete it too
      const quoteToDelete = quotes.find(q => q.id === id);
      if (quoteToDelete?.file_path) {
        const filePath = quoteToDelete.file_path.split("/").pop();
        if (filePath) {
          await supabase.storage
            .from("quote_attachments")
            .remove([filePath]);
        }
      }
      
      toast.success("Preventivo eliminato con successo");
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "Errore durante l'eliminazione del preventivo";
      setError(errorMessage);
      toast.error(errorMessage);
      throw e;
    }
  };

  // Upload attachment for a quote
  const uploadAttachment = async (file: File, quoteId: string): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${quoteId}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      
      const { data, error } = await supabase.storage
        .from("quote_attachments")
        .upload(fileName, file);
      
      if (error) throw error;
      
      const { data: publicUrlData } = supabase.storage
        .from("quote_attachments")
        .getPublicUrl(fileName);
      
      return publicUrlData.publicUrl;
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "Errore durante il caricamento del file";
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    }
  };

  return (
    <QuoteContext.Provider
      value={{
        quotes,
        filteredQuotes,
        isLoading,
        error,
        categoryFilter,
        statusFilter,
        setCategoryFilter,
        setStatusFilter,
        addQuote,
        updateQuote,
        updateQuoteStatus,
        deleteQuote,
        uploadAttachment
      }}
    >
      {children}
    </QuoteContext.Provider>
  );
};

export const useQuoteContext = () => {
  const context = useContext(QuoteContext);
  if (context === undefined) {
    throw new Error("useQuoteContext must be used within a QuoteProvider");
  }
  return context;
};
