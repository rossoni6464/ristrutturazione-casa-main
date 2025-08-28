
export type MaterialStatus = 'da-acquistare' | 'in-arrivo' | 'in-magazzino' | 'utilizzati';

export type MaterialCategory = 
  | 'pavimenti'
  | 'vernici' 
  | 'impianti' 
  | 'arredi'
  | 'idraulica'
  | 'elettrico'
  | 'altro';

export interface Material {
  id: string;
  name: string;
  description: string;
  category: MaterialCategory;
  quantityNeeded: number;
  quantityPurchased: number;
  estimatedCost: number;
  actualCost?: number;
  expectedDeliveryDate?: string; // ISO date string
  actualDeliveryDate?: string; // ISO date string
  status: MaterialStatus;
  relatedTaskId?: string; // Collegamento opzionale a un'attività
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface MaterialColumnInfo {
  id: MaterialStatus;
  title: string;
  backgroundColor: string;
}

export interface MaterialCategoryInfo {
  id: MaterialCategory;
  label: string;
  color: string;
}

export interface MaterialFilters {
  category: MaterialCategory | null;
  status: MaterialStatus | null;
  searchTerm: string;
  deliveryDateRange: {
    from: Date | null;
    to: Date | null;
  } | null;
}
