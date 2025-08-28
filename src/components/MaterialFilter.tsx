
import React from "react";
import { Search, Filter, X, CalendarRange } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useMaterialContext } from "@/context/MaterialContext";
import { MATERIAL_CATEGORIES, MATERIAL_COLUMNS } from "@/utils/materialUtils";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { DateRange } from "react-day-picker";

const MaterialFilter: React.FC = () => {
  const { 
    activeFilters, 
    setFilter, 
    clearFilters, 
    filteredMaterials,
    materials 
  } = useMaterialContext();

  // Controlla se ci sono filtri attivi
  const hasActiveFilters = 
    activeFilters.category !== null || 
    activeFilters.status !== null || 
    activeFilters.searchTerm !== "" ||
    (activeFilters.deliveryDateRange?.from !== null || activeFilters.deliveryDateRange?.to !== null);

  // Gestisce le modifiche al filtro della categoria
  const handleCategoryChange = (value: string) => {
    if (value === "all") {
      setFilter("category", null);
    } else {
      setFilter("category", value);
    }
  };

  // Gestisce le modifiche al filtro dello stato
  const handleStatusChange = (value: string) => {
    if (value === "all") {
      setFilter("status", null);
    } else {
      setFilter("status", value);
    }
  };

  // Gestisce le modifiche al filtro del termine di ricerca
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter("searchTerm", e.target.value);
  };

  // Gestisce le modifiche al filtro dell'intervallo di date
  const handleDateRangeChange = (range: DateRange | undefined) => {
    if (!range) {
      setFilter("deliveryDateRange", { from: null, to: null });
      return;
    }
    
    setFilter("deliveryDateRange", range);
  };

  return (
    <div className="mb-8 bg-white p-4 rounded-lg border shadow-sm">
      <div className="flex flex-col md:flex-row gap-3 mb-3">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cerca materiali..."
            className="pl-9"
            value={activeFilters.searchTerm}
            onChange={handleSearchChange}
          />
          {activeFilters.searchTerm && (
            <button
              onClick={() => setFilter("searchTerm", "")}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <Select
          value={activeFilters.category || "all"}
          onValueChange={handleCategoryChange}
        >
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tutte le categorie</SelectItem>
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

        <Select
          value={activeFilters.status || "all"}
          onValueChange={handleStatusChange}
        >
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Stato" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tutti gli stati</SelectItem>
            {MATERIAL_COLUMNS.map((column) => (
              <SelectItem key={column.id} value={column.id}>
                {column.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Popover>
          <PopoverTrigger asChild>
            <Button 
              variant="outline" 
              className="w-full md:w-auto flex justify-between items-center"
            >
              <CalendarRange className="mr-2 h-4 w-4" />
              <span>
                {activeFilters.deliveryDateRange?.from || activeFilters.deliveryDateRange?.to ? (
                  <>
                    {activeFilters.deliveryDateRange.from && 
                      format(activeFilters.deliveryDateRange.from, "dd/MM")}
                    {' - '}
                    {activeFilters.deliveryDateRange.to && 
                      format(activeFilters.deliveryDateRange.to, "dd/MM")}
                  </>
                ) : (
                  "Periodo consegna"
                )}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="range"
              defaultMonth={new Date()}
              selected={{
                from: activeFilters.deliveryDateRange?.from || undefined,
                to: activeFilters.deliveryDateRange?.to || undefined,
              }}
              onSelect={handleDateRangeChange}
              numberOfMonths={2}
              locale={it}
            />
            <div className="p-3 border-t border-border">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setFilter("deliveryDateRange", { from: null, to: null })}
                className="w-full"
              >
                <X className="mr-2 h-4 w-4" />
                Cancella date
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex flex-wrap justify-between items-center">
        <div className="flex flex-wrap gap-2">
          {activeFilters.category && (
            <Badge variant="secondary" className="flex gap-1 items-center">
              <span>Categoria: {MATERIAL_CATEGORIES.find(c => c.id === activeFilters.category)?.label}</span>
              <button onClick={() => setFilter("category", null)}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {activeFilters.status && (
            <Badge variant="secondary" className="flex gap-1 items-center">
              <span>Stato: {MATERIAL_COLUMNS.find(s => s.id === activeFilters.status)?.title}</span>
              <button onClick={() => setFilter("status", null)}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {(activeFilters.deliveryDateRange?.from || activeFilters.deliveryDateRange?.to) && (
            <Badge variant="secondary" className="flex gap-1 items-center">
              <span>
                Consegna: 
                {activeFilters.deliveryDateRange?.from && 
                  format(activeFilters.deliveryDateRange.from, " dd/MM")}
                {' - '}
                {activeFilters.deliveryDateRange?.to && 
                  format(activeFilters.deliveryDateRange.to, "dd/MM")}
              </span>
              <button onClick={() => setFilter("deliveryDateRange", { from: null, to: null })}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
        </div>

        <div className="flex items-center mt-2 md:mt-0">
          <div className="text-sm text-muted-foreground mr-3">
            {filteredMaterials.length} di {materials.length} materiali
          </div>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <Filter className="mr-2 h-4 w-4" />
              Cancella filtri
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MaterialFilter;
