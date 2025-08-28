
import { Material, MaterialStatus, MaterialCategory, MaterialColumnInfo, MaterialCategoryInfo } from "@/types/material";

// Funzione per generare ID univoci
export function generateMaterialId(): string {
  return `material_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}

// Definizione delle colonne del Kanban
export const MATERIAL_COLUMNS: MaterialColumnInfo[] = [
  {
    id: "da-acquistare",
    title: "Da acquistare",
    backgroundColor: "bg-red-50"
  },
  {
    id: "in-arrivo",
    title: "In arrivo",
    backgroundColor: "bg-yellow-50"
  },
  {
    id: "in-magazzino",
    title: "In magazzino",
    backgroundColor: "bg-blue-50"
  },
  {
    id: "utilizzati",
    title: "Utilizzati",
    backgroundColor: "bg-green-50"
  }
];

// Definizione delle categorie di materiali
export const MATERIAL_CATEGORIES: MaterialCategoryInfo[] = [
  {
    id: "pavimenti",
    label: "Pavimenti",
    color: "bg-amber-500"
  },
  {
    id: "vernici",
    label: "Vernici",
    color: "bg-indigo-500"
  },
  {
    id: "impianti",
    label: "Impianti",
    color: "bg-emerald-500"
  },
  {
    id: "arredi",
    label: "Arredi",
    color: "bg-purple-500"
  },
  {
    id: "idraulica",
    label: "Idraulica",
    color: "bg-sky-500"
  },
  {
    id: "elettrico",
    label: "Elettrico",
    color: "bg-rose-500"
  },
  {
    id: "altro",
    label: "Altro",
    color: "bg-gray-500"
  }
];

// Funzione per caricare i materiali dal localStorage
export function loadMaterials(): Material[] {
  try {
    const materialsData = localStorage.getItem("materials");
    return materialsData ? JSON.parse(materialsData) : [];
  } catch (error) {
    console.error("Errore nel caricamento dei materiali:", error);
    return [];
  }
}

// Funzione per salvare i materiali nel localStorage
export function saveMaterials(materials: Material[]): void {
  try {
    localStorage.setItem("materials", JSON.stringify(materials));
  } catch (error) {
    console.error("Errore nel salvataggio dei materiali:", error);
  }
}

// Funzione per filtrare i materiali per stato
export function getMaterialsByStatus(materials: Material[], status: MaterialStatus): Material[] {
  return materials.filter(material => material.status === status);
}

// Funzione per calcolare il costo totale per stato
export function calculateTotalCostByStatus(materials: Material[], status: MaterialStatus): number {
  return getMaterialsByStatus(materials, status).reduce((total, material) => {
    const cost = material.actualCost !== undefined ? material.actualCost : material.estimatedCost;
    return total + cost;
  }, 0);
}

// Funzione per calcolare il costo totale di tutti i materiali
export function calculateTotalCost(materials: Material[]): number {
  return materials.reduce((total, material) => {
    const cost = material.actualCost !== undefined ? material.actualCost : material.estimatedCost;
    return total + cost;
  }, 0);
}

// Funzione per formattare i costi in valuta EUR
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('it-IT', { 
    style: 'currency', 
    currency: 'EUR' 
  }).format(amount);
}
