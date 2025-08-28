
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { useTaskContext } from "@/context/TaskContext";
import { KANBAN_COLUMNS } from "@/utils/taskUtils";
import { TaskStatus } from "@/types/task";

const COLORS = ['#f59e0b', '#3b82f6', '#10b981']; // Colors for todo, inprogress, done

// Function to calculate total tasks by status
const calculateTasksByStatus = (tasks: any[], status: TaskStatus): number => {
  return tasks.filter(task => task.status === status).length;
};

const TaskCostChart: React.FC = () => {
  const { tasks } = useTaskContext();
  
  // Prepare data for the chart
  const data = KANBAN_COLUMNS.map((column, index) => {
    const count = calculateTasksByStatus(tasks, column.id as TaskStatus);
    return {
      name: column.title,
      value: count,
      color: COLORS[index]
    };
  }).filter(item => item.value > 0); // Filter out items with zero value
  
  // Calculate total tasks
  const totalTasks = data.reduce((sum, item) => sum + item.value, 0);
  
  // Customize chart tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-2 border shadow-sm rounded-md">
          <p className="font-medium">{payload[0].name}</p>
          <p className="text-sm">{payload[0].value} attività</p>
          <p className="text-xs text-muted-foreground">
            {Math.round((payload[0].value / totalTasks) * 100)}% del totale
          </p>
        </div>
      );
    }
    
    return null;
  };
  
  // Customize legend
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
        <CardTitle className="text-lg">Stato Attività</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center pt-2">
          <div className="text-2xl font-bold mb-2">
            {totalTasks} attività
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
            <p className="text-muted-foreground">Nessuna attività da visualizzare</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TaskCostChart;
