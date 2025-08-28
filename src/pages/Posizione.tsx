import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Euro, CheckCircle, TrendingUp } from "lucide-react";
import RefreshButton from "@/components/RefreshButton";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { Gasto } from "@/types/gasto";
import type { Quote } from "@/types/quote";
import { calculateTotalAcceptedCost, formatCurrency } from "@/utils/quoteUtils";

const Posizione: React.FC = () => {
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Errore",
          description: "Devi essere autenticato per visualizzare la posizione",
          variant: "destructive",
        });
        return;
      }

      // Fetch gastos (payments)
      const { data: gastosData, error: gastosError } = await supabase
        .from('gasto')
        .select('*')
        .eq('user_id', user.id);

      if (gastosError) {
        throw gastosError;
      }

      // Fetch quotes
      const { data: quotesData, error: quotesError } = await supabase
        .from('quotes')
        .select('*')
        .eq('user_id', user.id);

      if (quotesError) {
        throw quotesError;
      }

      setGastos(gastosData || []);
      setQuotes(quotesData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Errore",
        description: "Errore nel caricamento dei dati",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Calculate totals
  const totalePagato = gastos.reduce((sum, gasto) => sum + gasto.importo, 0);
  const totaleAccettati = calculateTotalAcceptedCost(quotes);
  const differenza = totaleAccettati - totalePagato;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container py-6">
        <h1 className="text-3xl font-bold tracking-tight mb-6">Posizione Finanziaria</h1>
        <p className="text-muted-foreground mb-8 max-w-3xl">
          Panoramica della situazione finanziaria del progetto di ristrutturazione.
        </p>
        
        {loading ? (
          <div className="flex justify-center py-8">
            <div>Caricamento...</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Totale Pagato Card */}
            <Card className="border-green-200 bg-green-50/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-green-700">
                  Totale Pagato
                </CardTitle>
                <Euro className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-800">
                  {formatCurrency(totalePagato)}
                </div>
                <p className="text-xs text-green-600 mt-1">
                  Somma di tutti i pagamenti effettuati
                </p>
              </CardContent>
            </Card>

            {/* Preventivi Accettati Card */}
            <Card className="border-blue-200 bg-blue-50/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-blue-700">
                  Preventivi Accettati
                </CardTitle>
                <CheckCircle className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-800">
                  {formatCurrency(totaleAccettati)}
                </div>
                <p className="text-xs text-blue-600 mt-1">
                  Valore totale dei preventivi accettati
                </p>
              </CardContent>
            </Card>

            {/* Differenza Card */}
            <Card className={`border-${differenza >= 0 ? 'orange' : 'red'}-200 bg-${differenza >= 0 ? 'orange' : 'red'}-50/50`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className={`text-sm font-medium text-${differenza >= 0 ? 'orange' : 'red'}-700`}>
                  {differenza >= 0 ? 'Rimanente da Pagare' : 'Eccedenza Pagata'}
                </CardTitle>
                <TrendingUp className={`h-4 w-4 text-${differenza >= 0 ? 'orange' : 'red'}-600`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold text-${differenza >= 0 ? 'orange' : 'red'}-800`}>
                  {formatCurrency(Math.abs(differenza))}
                </div>
                <p className={`text-xs text-${differenza >= 0 ? 'orange' : 'red'}-600 mt-1`}>
                  {differenza >= 0 
                    ? 'Importo ancora da versare' 
                    : 'Importo pagato in eccesso'
                  }
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Summary Section */}
        {!loading && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Riepilogo Posizione
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium">Preventivi Accettati:</span>
                  <span className="text-blue-600 font-semibold">{formatCurrency(totaleAccettati)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="font-medium">Totale Pagato:</span>
                  <span className="text-green-600 font-semibold">{formatCurrency(totalePagato)}</span>
                </div>
                <div className="flex justify-between items-center py-2 font-bold text-lg">
                  <span>Differenza:</span>
                  <span className={differenza >= 0 ? 'text-orange-600' : 'text-red-600'}>
                    {differenza >= 0 ? '+' : ''}{formatCurrency(differenza)}
                  </span>
                </div>
                
                {differenza > 0 && (
                  <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                    <p className="text-orange-800 text-sm">
                      <strong>Nota:</strong> Hai ancora {formatCurrency(differenza)} da pagare secondo i preventivi accettati.
                    </p>
                  </div>
                )}
                
                {differenza < 0 && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-800 text-sm">
                      <strong>Attenzione:</strong> Hai pagato {formatCurrency(Math.abs(differenza))} in più rispetto ai preventivi accettati.
                    </p>
                  </div>
                )}
                
                {differenza === 0 && (
                  <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-green-800 text-sm">
                      <strong>Perfetto!</strong> I pagamenti effettuati corrispondono esattamente ai preventivi accettati.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
      <RefreshButton />
    </div>
  );
};

export default Posizione;
