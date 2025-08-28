
import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { 
  Table, 
  TableBody, 
  TableCaption, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";
import RefreshButton from "@/components/RefreshButton";
import AddGastoForm from "@/components/AddGastoForm";
import EditGastoForm from "@/components/EditGastoForm";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { Gasto } from "@/types/gasto";
import { Edit, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";


// Funzione per formattare l'importo come valuta
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
};

// Funzione per formattare la data
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const Gasto: React.FC = () => {
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingGasto, setEditingGasto] = useState<Gasto | null>(null);
  const { toast } = useToast();

  const fetchGastos = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Errore",
          description: "Devi essere autenticato per visualizzare i pagamenti",
          variant: "destructive",
        });
        return;
      }

      const { data, error } = await supabase
        .from('gasto')
        .select('*')
        .eq('user_id', user.id)
        .order('datpagamento', { ascending: false });

      if (error) {
        throw error;
      }

      setGastos(data || []);
    } catch (error) {
      console.error('Error fetching gastos:', error);
      toast({
        title: "Errore",
        description: "Errore nel caricamento dei pagamenti",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGastos();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container py-6">
        <h1 className="text-3xl font-bold tracking-tight mb-6">Gasto</h1>
        <p className="text-muted-foreground mb-8 max-w-3xl">
          Visualizza e gestisci tutte le spese completate per la ristrutturazione della tua casa.
        </p>
        
        <AddGastoForm onGastoAdded={fetchGastos} />
        
        <Card className="mb-6">
          <CardHeader className="bg-muted/50">
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Spese Completate
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {loading ? (
              <div className="flex justify-center py-8">
                <div>Caricamento...</div>
              </div>
            ) : (
              <Table>
                <TableCaption>Elenco delle spese completate</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Beneficiario</TableHead>
                    <TableHead>Data Pagamento</TableHead>
                    <TableHead>N. Fattura</TableHead>
                    <TableHead>Data Fattura</TableHead>
                    <TableHead>Importo</TableHead>
                    <TableHead>Tipo Pagamento</TableHead>
                    <TableHead>Banca</TableHead>
                    <TableHead>File</TableHead>
                    <TableHead>Azioni</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {gastos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                        Nessun pagamento registrato. Aggiungi il primo pagamento utilizzando il pulsante sopra.
                      </TableCell>
                    </TableRow>
                  ) : (
                    <>
                      {gastos.map((gasto) => (
                        <TableRow key={gasto.id}>
                          <TableCell className="font-medium">{gasto.beneficiario}</TableCell>
                          <TableCell>{formatDate(gasto.datpagamento)}</TableCell>
                          <TableCell>{gasto.nfattura || '-'}</TableCell>
                          <TableCell>{gasto.datfattura ? formatDate(gasto.datfattura) : '-'}</TableCell>
                          <TableCell>{formatCurrency(gasto.importo)}</TableCell>
                          <TableCell className="capitalize">{gasto.tipopagamento.replace('_', ' ').replace('-', ' ')}</TableCell>
                          <TableCell>{gasto.bancapagato || '-'}</TableCell>
                          <TableCell>
                            {gasto.file_path ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  const { data } = supabase.storage
                                    .from('gasto-files')
                                    .getPublicUrl(gasto.file_path!);
                                  window.open(data.publicUrl, '_blank');
                                }}
                              >
                                <FileText className="h-4 w-4" />
                              </Button>
                            ) : (
                              '-'
                            )}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setEditingGasto(gasto)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="font-semibold bg-muted/30">
                        <TableCell colSpan={4}>Totale Pagato</TableCell>
                        <TableCell>{formatCurrency(gastos.reduce((sum, gasto) => sum + gasto.importo, 0))}</TableCell>
                        <TableCell colSpan={4}></TableCell>
                      </TableRow>
                    </>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
        
        {editingGasto && (
          <EditGastoForm
            gasto={editingGasto}
            open={!!editingGasto}
            onOpenChange={(open) => !open && setEditingGasto(null)}
            onGastoUpdated={fetchGastos}
          />
        )}
      </main>
      <RefreshButton />
    </div>
  );
};

export default Gasto;
