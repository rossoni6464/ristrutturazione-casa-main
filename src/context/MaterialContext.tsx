
import React, { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { Material, MaterialStatus, MaterialCategory } from "@/types/material";
import { generateMaterialId } from "@/utils/materialUtils";
import { supabase } from "@/integrations/supabase/client";

interface MaterialContextType {
  materials: Material[];
  addMaterial: (material: Omit<Material, "id" | "createdAt" | "updatedAt">) => void;
  updateMaterial: (id: string, updatedMaterial: Partial<Material>) => void;
  updateMaterialStatus: (id: string, newStatus: MaterialStatus) => void;
  deleteMaterial: (id: string) => void;
  filteredMaterials: Material[];
  activeFilters: {
    category: MaterialCategory | null;
    status: MaterialStatus | null;
    searchTerm: string;
    deliveryDateRange: {
      from: Date | null;
      to: Date | null;
    } | null;
  };
  setFilter: (type: "category" | "status" | "searchTerm" | "deliveryDateRange", value: any) => void;
  clearFilters: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const MaterialContext = createContext<MaterialContextType | undefined>(undefined);

export const useMaterialContext = () => {
  const context = useContext(MaterialContext);
  if (!context) {
    throw new Error("useMaterialContext deve essere usato all'interno di un MaterialProvider");
  }
  return context;
};

export const MaterialProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilters, setActiveFilters] = useState({
    category: null as MaterialCategory | null,
    status: null as MaterialStatus | null,
    searchTerm: "",
    deliveryDateRange: {
      from: null as Date | null,
      to: null as Date | null,
    },
  });

  // Carica i materiali da Supabase
  const fetchMaterials = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('materials')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      // Trasforma i dati dal formato del database al formato dell'applicazione
      const formattedData = data.map(item => ({
        id: item.id,
        name: item.name,
        description: item.description || "",
        category: item.category as MaterialCategory,
        quantityNeeded: item.quantity_needed,
        quantityPurchased: item.quantity_purchased,
        estimatedCost: item.estimated_cost,
        actualCost: item.actual_cost,
        expectedDeliveryDate: item.expected_delivery_date,
        actualDeliveryDate: item.actual_delivery_date,
        status: item.status as MaterialStatus,
        relatedTaskId: item.related_task_id,
        createdAt: item.created_at,
        updatedAt: item.updated_at
      }));

      setMaterials(formattedData);
    } catch (error) {
      console.error("Errore nel caricamento dei materiali:", error);
      toast.error("Non è stato possibile caricare i materiali");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Controllo autenticazione e caricamento materiali
    const checkAuth = async () => {
      const { data } = await supabase.auth.getSession();
      setIsAuthenticated(!!data.session);
      
      if (data.session) {
        fetchMaterials();
      } else {
        setMaterials([]);
        setIsLoading(false);
      }
    };

    checkAuth();

    // Ascolta i cambiamenti di autenticazione
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session);
      
      if (session) {
        fetchMaterials();
      } else {
        // Logout - pulisci materiali
        setMaterials([]);
        setIsLoading(false);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const addMaterial = async (material: Omit<Material, "id" | "createdAt" | "updatedAt">) => {
    if (!isAuthenticated) {
      toast.error("Devi effettuare l'accesso per aggiungere materiali");
      return;
    }

    try {
      // Conversione dei dati al formato del database
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        throw new Error("Utente non autenticato");
      }

      const dbMaterial = {
        name: material.name,
        description: material.description,
        category: material.category,
        quantity_needed: material.quantityNeeded,
        quantity_purchased: material.quantityPurchased,
        estimated_cost: material.estimatedCost,
        actual_cost: material.actualCost,
        expected_delivery_date: material.expectedDeliveryDate,
        actual_delivery_date: material.actualDeliveryDate,
        status: material.status,
        related_task_id: material.relatedTaskId,
        user_id: userData.user.id
      };

      const { data, error } = await supabase
        .from('materials')
        .insert(dbMaterial)
        .select()
        .single();

      if (error) {
        throw error;
      }

      // Trasforma il risultato dal database al formato dell'applicazione
      const newMaterial: Material = {
        id: data.id,
        name: data.name,
        description: data.description || "",
        category: data.category as MaterialCategory,
        quantityNeeded: data.quantity_needed,
        quantityPurchased: data.quantity_purchased,
        estimatedCost: data.estimated_cost,
        actualCost: data.actual_cost,
        expectedDeliveryDate: data.expected_delivery_date,
        actualDeliveryDate: data.actual_delivery_date,
        status: data.status as MaterialStatus,
        relatedTaskId: data.related_task_id,
        createdAt: data.created_at,
        updatedAt: data.updated_at
      };
      
      setMaterials((prevMaterials) => [newMaterial, ...prevMaterials]);
      toast.success("Materiale aggiunto con successo!");
    } catch (error) {
      console.error("Errore nell'aggiunta del materiale:", error);
      toast.error("Non è stato possibile aggiungere il materiale");
    }
  };

  const updateMaterial = async (id: string, updatedMaterial: Partial<Material>) => {
    if (!isAuthenticated) {
      toast.error("Devi effettuare l'accesso per aggiornare materiali");
      return;
    }

    try {
      // Conversione dei dati al formato del database
      const dbMaterial: Record<string, any> = {};
      
      if (updatedMaterial.name !== undefined) dbMaterial.name = updatedMaterial.name;
      if (updatedMaterial.description !== undefined) dbMaterial.description = updatedMaterial.description;
      if (updatedMaterial.category !== undefined) dbMaterial.category = updatedMaterial.category;
      if (updatedMaterial.quantityNeeded !== undefined) dbMaterial.quantity_needed = updatedMaterial.quantityNeeded;
      if (updatedMaterial.quantityPurchased !== undefined) dbMaterial.quantity_purchased = updatedMaterial.quantityPurchased;
      if (updatedMaterial.estimatedCost !== undefined) dbMaterial.estimated_cost = updatedMaterial.estimatedCost;
      if (updatedMaterial.actualCost !== undefined) dbMaterial.actual_cost = updatedMaterial.actualCost;
      if (updatedMaterial.expectedDeliveryDate !== undefined) dbMaterial.expected_delivery_date = updatedMaterial.expectedDeliveryDate;
      if (updatedMaterial.actualDeliveryDate !== undefined) dbMaterial.actual_delivery_date = updatedMaterial.actualDeliveryDate;
      if (updatedMaterial.status !== undefined) dbMaterial.status = updatedMaterial.status;
      if (updatedMaterial.relatedTaskId !== undefined) dbMaterial.related_task_id = updatedMaterial.relatedTaskId;
      
      // Aggiorna sempre updated_at
      dbMaterial.updated_at = new Date().toISOString();

      const { error } = await supabase
        .from('materials')
        .update(dbMaterial)
        .eq('id', id);

      if (error) {
        throw error;
      }

      // Aggiorna lo stato locale
      setMaterials((prevMaterials) =>
        prevMaterials.map((material) =>
          material.id === id
            ? {
                ...material,
                ...updatedMaterial,
                updatedAt: new Date().toISOString(),
              }
            : material
        )
      );
      
      toast.success("Materiale aggiornato con successo!");
    } catch (error) {
      console.error("Errore nell'aggiornamento del materiale:", error);
      toast.error("Non è stato possibile aggiornare il materiale");
    }
  };

  const updateMaterialStatus = async (id: string, newStatus: MaterialStatus) => {
    if (!isAuthenticated) {
      toast.error("Devi effettuare l'accesso per aggiornare lo stato");
      return;
    }

    try {
      const updatedAt = new Date().toISOString();
      
      const { error } = await supabase
        .from('materials')
        .update({
          status: newStatus,
          updated_at: updatedAt
        })
        .eq('id', id);

      if (error) {
        throw error;
      }

      // Aggiorna lo stato locale
      setMaterials((prevMaterials) =>
        prevMaterials.map((material) =>
          material.id === id
            ? {
                ...material,
                status: newStatus,
                updatedAt
              }
            : material
        )
      );
      
      toast.success("Stato materiale aggiornato!");
    } catch (error) {
      console.error("Errore nell'aggiornamento dello stato del materiale:", error);
      toast.error("Non è stato possibile aggiornare lo stato del materiale");
    }
  };

  const deleteMaterial = async (id: string) => {
    if (!isAuthenticated) {
      toast.error("Devi effettuare l'accesso per eliminare materiali");
      return;
    }

    try {
      const { error } = await supabase
        .from('materials')
        .delete()
        .eq('id', id);

      if (error) {
        throw error;
      }

      // Aggiorna lo stato locale
      setMaterials((prevMaterials) => prevMaterials.filter((material) => material.id !== id));
      toast.success("Materiale eliminato con successo!");
    } catch (error) {
      console.error("Errore nell'eliminazione del materiale:", error);
      toast.error("Non è stato possibile eliminare il materiale");
    }
  };

  const setFilter = (
    type: "category" | "status" | "searchTerm" | "deliveryDateRange",
    value: any
  ) => {
    setActiveFilters((prev) => ({
      ...prev,
      [type]: value,
    }));
  };

  const clearFilters = () => {
    setActiveFilters({
      category: null,
      status: null,
      searchTerm: "",
      deliveryDateRange: {
        from: null,
        to: null,
      },
    });
  };

  // Applica i filtri ai materiali
  const filteredMaterials = materials.filter((material) => {
    // Filtro per categoria
    if (activeFilters.category && material.category !== activeFilters.category) {
      return false;
    }

    // Filtro per stato
    if (activeFilters.status && material.status !== activeFilters.status) {
      return false;
    }

    // Filtro per termine di ricerca
    if (activeFilters.searchTerm) {
      const searchTermLower = activeFilters.searchTerm.toLowerCase();
      return (
        material.name.toLowerCase().includes(searchTermLower) ||
        material.description.toLowerCase().includes(searchTermLower)
      );
    }

    // Filtro per intervallo di date di consegna
    if (
      activeFilters.deliveryDateRange &&
      (activeFilters.deliveryDateRange.from || activeFilters.deliveryDateRange.to)
    ) {
      const expectedDeliveryDate = material.expectedDeliveryDate
        ? new Date(material.expectedDeliveryDate)
        : null;

      if (!expectedDeliveryDate) {
        return false;
      }

      if (
        activeFilters.deliveryDateRange.from &&
        expectedDeliveryDate < activeFilters.deliveryDateRange.from
      ) {
        return false;
      }

      if (
        activeFilters.deliveryDateRange.to &&
        expectedDeliveryDate > activeFilters.deliveryDateRange.to
      ) {
        return false;
      }
    }

    return true;
  });

  return (
    <MaterialContext.Provider
      value={{
        materials,
        addMaterial,
        updateMaterial,
        updateMaterialStatus,
        deleteMaterial,
        filteredMaterials,
        activeFilters,
        setFilter,
        clearFilters,
        isAuthenticated,
        isLoading
      }}
    >
      {children}
    </MaterialContext.Provider>
  );
};
