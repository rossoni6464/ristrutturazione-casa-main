
import React from "react";
import { Quote } from "@/types/quote";
import { formatCurrency, formatDate, QUOTE_CATEGORIES } from "@/utils/quoteUtils";
import { 
  Card, 
  CardHeader, 
  CardContent, 
  CardFooter 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, Receipt, FileText, Trash2, Pencil, StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuoteContext } from "@/context/QuoteContext";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import AddQuoteForm from "./AddQuoteForm";

interface QuoteCardProps {
  quote: Quote;
  showEditEmoji?: boolean;
}

const QuoteCard: React.FC<QuoteCardProps> = ({ quote, showEditEmoji = false }) => {
  const { deleteQuote } = useQuoteContext();
  const categoryName = QUOTE_CATEGORIES.find(cat => cat.id === quote.category)?.name || quote.category;
  
  const getCategoryColor = () => {
    switch(quote.category) {
      case "elettrico": return "bg-yellow-100 text-yellow-800";
      case "idraulica": return "bg-blue-100 text-blue-800";
      case "muratura": return "bg-stone-100 text-stone-800";
      case "finiture": return "bg-purple-100 text-purple-800";
      case "arredamento": return "bg-indigo-100 text-indigo-800";
      case "giardino": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Sei sicuro di voler eliminare questo preventivo?")) {
      await deleteQuote(quote.id);
    }
  };

  const openFile = () => {
    if (quote.file_path) {
      window.open(quote.file_path, "_blank");
    }
  };

  return (
    <Card className="mb-3 border shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="p-3 pb-0">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-medium text-base line-clamp-1">{quote.provider_name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">{quote.description}</p>
          </div>
          <Badge variant="secondary" className={`${getCategoryColor()} ml-1`}>
            {categoryName}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="p-3 pt-2">
        <div className="flex flex-col gap-1 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Importo:</span>
            <span className="font-medium">{formatCurrency(quote.actual_cost || quote.estimated_cost)}</span>
          </div>
          
          {quote.received_date && (
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground flex items-center">
                <CalendarIcon className="h-3 w-3 mr-1" /> Ricevuto:
              </span>
              <span>{formatDate(quote.received_date)}</span>
            </div>
          )}
          
          {quote.expiration_date && (
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground flex items-center">
                <CalendarIcon className="h-3 w-3 mr-1" /> Scadenza:
              </span>
              <span>{formatDate(quote.expiration_date)}</span>
            </div>
          )}

          {/* Add notes field - display for all quotes but especially important for "Da Richiedere" */}
          {quote.notes && (
            <div className="mt-2 border-t pt-2">
              <div className="flex items-start">
                <StickyNote className="h-3 w-3 mr-1 mt-1 text-muted-foreground" />
                <span className="text-sm text-muted-foreground italic">{quote.notes}</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="p-2 pt-0 flex justify-between">
        <div className="flex gap-1">
          {quote.file_path && (
            <Button variant="outline" size="sm" onClick={openFile} title="Visualizza allegato">
              <FileText className="h-4 w-4" />
            </Button>
          )}
          
          <Dialog>
            <DialogTrigger asChild>
              <Button 
                variant={showEditEmoji ? "default" : "outline"} 
                size="sm" 
                title="Modifica preventivo"
                className={showEditEmoji ? "bg-yellow-500 text-white hover:bg-yellow-600" : ""}
              >
                {showEditEmoji ? (
                  <Pencil className="h-4 w-4" />
                ) : (
                  <Receipt className="h-4 w-4" />
                )}
              </Button>
            </DialogTrigger>
            <AddQuoteForm editQuote={quote} />
          </Dialog>
        </div>
        
        <Button variant="ghost" size="sm" onClick={handleDelete} className="text-red-500 hover:text-red-700 hover:bg-red-50" title="Elimina preventivo">
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
};

export default QuoteCard;
