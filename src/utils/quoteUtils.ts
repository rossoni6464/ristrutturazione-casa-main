
import { Quote, QuoteStatus } from "@/types/quote";

export const QUOTE_CATEGORIES = [
  { id: "elettrico", name: "Impianto Elettrico" },
  { id: "idraulica", name: "Impianto Idraulico" },
  { id: "muratura", name: "Muratura" },
  { id: "finiture", name: "Finiture" },
  { id: "arredamento", name: "Arredamento" },
  { id: "giardino", name: "Giardino" },
  { id: "altro", name: "Altro" }
];

export const QUOTE_COLUMNS = [
  { 
    id: "da_richiedere", 
    title: "Da Richiedere"
  },
  { 
    id: "in_attesa", 
    title: "In Attesa"
  },
  { 
    id: "ricevuti", 
    title: "Ricevuti"
  },
  { 
    id: "accettati", 
    title: "Accettati"
  },
  { 
    id: "scartati", 
    title: "Scartati"
  }
];

export const getQuotesByStatus = (quotes: Quote[], status: QuoteStatus): Quote[] => {
  return quotes.filter(quote => quote.status === status);
};

export const calculateTotalCostByStatus = (quotes: Quote[], status: QuoteStatus): number => {
  return quotes
    .filter(quote => quote.status === status)
    .reduce((total, quote) => {
      // Use actual cost if available, otherwise estimated cost
      const cost = quote.actual_cost !== null && quote.actual_cost !== undefined 
        ? quote.actual_cost 
        : quote.estimated_cost;
      return total + cost;
    }, 0);
};

export const calculateTotalAcceptedCost = (quotes: Quote[]): number => {
  return calculateTotalCostByStatus(quotes, "accettati");
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('it-IT', { 
    style: 'currency', 
    currency: 'EUR'
  }).format(amount);
};

// Format date for display
export const formatDate = (dateString?: string): string => {
  if (!dateString) return '-';
  
  return new Date(dateString).toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};
