
import React from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES, KANBAN_COLUMNS } from "@/utils/taskUtils";
import { useTaskContext } from "@/context/TaskContext";

const TaskFilter: React.FC = () => {
  const { activeFilters, setFilter, clearFilters } = useTaskContext();
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter("searchTerm", e.target.value);
  };
  
  const handleCategoryChange = (value: string) => {
    setFilter("category", value === "all" ? null : value);
  };
  
  const handleStatusChange = (value: string) => {
    setFilter("status", value === "all" ? null : value);
  };
  
  const isFiltersActive = activeFilters.category || activeFilters.status || activeFilters.searchTerm;
  
  return (
    <div className="w-full bg-white p-4 rounded-lg shadow-sm mb-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Cerca attività..."
            className="pl-8"
            value={activeFilters.searchTerm}
            onChange={handleSearchChange}
          />
        </div>
        
        <Select
          value={activeFilters.category || "all"}
          onValueChange={handleCategoryChange}
        >
          <SelectTrigger>
            <SelectValue placeholder="Filtra per categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tutte le categorie</SelectItem>
            {CATEGORIES.map((category) => (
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
          <SelectTrigger>
            <SelectValue placeholder="Filtra per stato" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tutti gli stati</SelectItem>
            {KANBAN_COLUMNS.map((column) => (
              <SelectItem key={column.id} value={column.id}>
                {column.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      {/* Active filters */}
      {isFiltersActive && (
        <div className="flex flex-wrap gap-2 mt-4 items-center">
          <span className="text-sm text-muted-foreground">Filtri attivi:</span>
          
          {activeFilters.category && (
            <Badge variant="secondary" className="flex items-center gap-1">
              {CATEGORIES.find(c => c.id === activeFilters.category)?.label}
              <Button
                variant="ghost"
                size="icon"
                className="h-4 w-4 p-0 ml-1"
                onClick={() => setFilter("category", null)}
              >
                <X className="h-3 w-3" />
                <span className="sr-only">Rimuovi filtro</span>
              </Button>
            </Badge>
          )}
          
          {activeFilters.status && (
            <Badge variant="secondary" className="flex items-center gap-1">
              {KANBAN_COLUMNS.find(c => c.id === activeFilters.status)?.title}
              <Button
                variant="ghost"
                size="icon"
                className="h-4 w-4 p-0 ml-1"
                onClick={() => setFilter("status", null)}
              >
                <X className="h-3 w-3" />
                <span className="sr-only">Rimuovi filtro</span>
              </Button>
            </Badge>
          )}
          
          {activeFilters.searchTerm && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Ricerca: {activeFilters.searchTerm}
              <Button
                variant="ghost"
                size="icon"
                className="h-4 w-4 p-0 ml-1"
                onClick={() => setFilter("searchTerm", "")}
              >
                <X className="h-3 w-3" />
                <span className="sr-only">Rimuovi filtro</span>
              </Button>
            </Badge>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="ml-auto text-xs"
          >
            Cancella tutti
          </Button>
        </div>
      )}
    </div>
  );
};

export default TaskFilter;
