import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ApprovalPieChartProps {
  approved: number;
  reproved: number;
}

const prepareData = (approved: number, reproved: number) => [
  { name: 'Aprovados', value: approved, 
    approved: approved, reproved: reproved },
  { name: 'Reprovados', value: reproved,
    approved: approved, reproved: reproved },
];

const COLORS = ['#22c55e', '#ef4444']; // success, error

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload; 
    const total = data.approved + data.reproved;
    const percent = total > 0 ? ((data.value / total) * 100).toFixed(1) : 0;

    return (
      <div className="bg-background-dark bg-opacity-80 p-2 border border-gray-600 rounded shadow-lg text-foreground-dark text-sm">
        <p className="font-semibold">{`${data.name}: ${data.value}`}</p>
        <p>{`(${percent}%)`}</p>
      </div>
    );
  }
  return null;
};

const renderLegend = (props: any) => {
  const { payload } = props;

  return (
    <ul className="flex justify-center space-x-4 mt-4"> 
      {
        payload.map((entry: any, index: number) => (
          <li key={`item-${index}`} className="flex items-center text-sm text-foreground dark:text-foreground-dark">
            <span className="w-3 h-3 mr-2 rounded-full" style={{ backgroundColor: entry.color }}></span>
            {entry.value} ({entry.payload.value}) 
          </li>
        ))
      }
    </ul>
  );
};


const ApprovalPieChart: React.FC<ApprovalPieChartProps> = ({ approved, reproved }) => {
  const data = prepareData(approved, reproved);
  const total = approved + reproved;

  return (
    <div className="w-full h-72 relative bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
       <h3 className="text-lg font-semibold text-center text-foreground dark:text-foreground-dark mb-2">
           Resultado Geral
       </h3>
      {total > 0 ? (
        <ResponsiveContainer width="100%" height="80%">
          <PieChart>
            <Pie
              data={data}
              cx="50%" 
              cy="50%" 
              innerRadius={50}
              outerRadius={80}
              fill="#8884d8" 
              paddingAngle={2} 
              dataKey="value" 
              labelLine={false} 
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip approved={approved} reproved={reproved} />} />
            <Legend content={renderLegend} verticalAlign="bottom" align="center" />
          </PieChart>
        </ResponsiveContainer>
      ) : (
          <div className="flex items-center justify-center h-[calc(100%-40px)] text-gray-500"> 
              Nenhum dado para exibir.
          </div>
      )}
    </div>
  );
};

export default ApprovalPieChart;