
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { useMaterialContext } from "@/context/MaterialContext";
import { MATERIAL_COLUMNS, calculateTotalCostByStatus, formatCurrency } from "@/utils/materialUtils";

const COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'];

const MaterialCostChart: React.FC = () => {
  const { materials } = useMaterialContext();
  
  // Prepara i dati per il grafico
  const data = MATERIAL_COLUMNS.map((column, index) => {
    const cost = calculateTotalCostByStatus(materials, column.id);
    return {
      name: column.title,
      value: cost,
      color: COLORS[index]
    };
  }).filter(item => item.value > 0); // Filtriamo gli elementi con valore zero
  
  // Calcola il costo totale
  const totalCost = data.reduce((sum, item) => sum + item.value, 0);
  
  // Personalizza il tooltip del grafico
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-2 border shadow-sm rounded-md">
          <p className="font-medium">{payload[0].name}</p>
          <p className="text-sm">{formatCurrency(payload[0].value)}</p>
          <p className="text-xs text-muted-foreground">
            {Math.round((payload[0].value / totalCost) * 100)}% del totale
          </p>
        </div>
      );
    }
    
    return null;
  };
  
  // Personalizza la legenda
  const renderLegend = (props: any) => {
    const { payload } = props;
    
    return (
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 pt-4">
        {payload.map((entry: any, index: number) => (
          <li key={`item-${index}`} className="flex items-center">
            <div className="w-3 h-3 rounded-full mr-1" style={{ backgroundColor: entry.color }} />
            <span className="text-sm">{entry.value}</span>
          </li>
        ))}
      </ul>
    );
  };
  
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Costi Materiali</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center pt-2">
          <div className="text-2xl font-bold mb-2">
            {formatCurrency(totalCost)}
          </div>
        </div>
        
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={30}
                outerRadius={70}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                content={renderLegend}
                verticalAlign="bottom"
                align="center"
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[200px] flex items-center justify-center">
            <p className="text-muted-foreground">Nessun costo da visualizzare</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MaterialCostChart;
