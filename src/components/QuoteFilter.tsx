
import React from "react";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import { QUOTE_CATEGORIES, QUOTE_COLUMNS } from "@/utils/quoteUtils";
import { useQuoteContext } from "@/context/QuoteContext";

const QuoteFilter: React.FC = () => {
  const { 
    setCategoryFilter, 
    setStatusFilter,
    categoryFilter,
    statusFilter
  } = useQuoteContext();

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm mb-6 flex flex-col sm:flex-row gap-4">
      <div className="w-full sm:w-1/2">
        <Label htmlFor="category-filter">Filtra per categoria</Label>
        <Select
          value={categoryFilter || "all"}
          onValueChange={setCategoryFilter}
        >
          <SelectTrigger id="category-filter" className="w-full">
            <SelectValue placeholder="Tutte le categorie" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tutte le categorie</SelectItem>
            {QUOTE_CATEGORIES.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="w-full sm:w-1/2">
        <Label htmlFor="status-filter">Filtra per stato</Label>
        <Select
          value={statusFilter || "all"}
          onValueChange={setStatusFilter}
        >
          <SelectTrigger id="status-filter" className="w-full">
            <SelectValue placeholder="Tutti gli stati" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tutti gli stati</SelectItem>
            {QUOTE_COLUMNS.map((column) => (
              <SelectItem key={column.id} value={column.id}>
                {column.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default QuoteFilter;
