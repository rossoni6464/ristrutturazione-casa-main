
import React from "react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Calendar, Euro } from "lucide-react";
import { Material } from "@/types/material";
import { Button } from "@/components/ui/button";
import { MATERIAL_CATEGORIES, formatCurrency } from "@/utils/materialUtils";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { useMaterialContext } from "@/context/MaterialContext";
import AddMaterialForm from "./AddMaterialForm";

interface MaterialCardProps {
  material: Material;
}

const MaterialCard: React.FC<MaterialCardProps> = ({ material }) => {
  const { deleteMaterial } = useMaterialContext();
  const category = MATERIAL_CATEGORIES.find(cat => cat.id === material.category);
  
  const handleDelete = () => {
    if (window.confirm(`Sei sicuro di voler eliminare "${material.name}"?`)) {
      deleteMaterial(material.id);
    }
  };

  return (
    <Card className="w-full mb-3 card-shadow hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <Badge className={`${category?.color} text-white mb-2`}>
              {category?.label || material.category}
            </Badge>
            <CardTitle className="text-lg">{material.name}</CardTitle>
          </div>
        </div>
        <CardDescription className="mt-1 line-clamp-2">
          {material.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-3 pt-0">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <p className="text-muted-foreground">Quantità:</p>
            <p className="font-medium">
              {material.quantityPurchased} / {material.quantityNeeded}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Costo:</p>
            <p className="font-medium flex items-center">
              <Euro className="h-3.5 w-3.5 mr-1 opacity-70" />
              {material.actualCost 
                ? formatCurrency(material.actualCost)
                : formatCurrency(material.estimatedCost)}
            </p>
          </div>
        </div>
        
        {material.expectedDeliveryDate && (
          <div className="mt-2 flex items-center text-sm">
            <Calendar className="h-3.5 w-3.5 mr-1 opacity-70" />
            <span className="text-muted-foreground mr-1">Consegna prevista:</span>
            <span className="font-medium">
              {format(new Date(material.expectedDeliveryDate), "dd MMM yyyy", { locale: it })}
            </span>
          </div>
        )}
        
        {material.actualDeliveryDate && (
          <div className="mt-1 flex items-center text-sm">
            <Calendar className="h-3.5 w-3.5 mr-1 text-green-500" />
            <span className="text-muted-foreground mr-1">Consegnato il:</span>
            <span className="font-medium">
              {format(new Date(material.actualDeliveryDate), "dd MMM yyyy", { locale: it })}
            </span>
          </div>
        )}
      </CardContent>
      <CardFooter className="pt-0 flex justify-end">
        <Dialog>
          <DialogTrigger asChild>
            <Button size="sm" variant="ghost">
              <Pencil className="h-4 w-4 mr-1" />
              Modifica
            </Button>
          </DialogTrigger>
          <AddMaterialForm materialToEdit={material} />
        </Dialog>
        <Button size="sm" variant="ghost" onClick={handleDelete} className="text-destructive">
          <Trash2 className="h-4 w-4 mr-1" />
          Elimina
        </Button>
      </CardFooter>
    </Card>
  );
};

export default MaterialCard;
