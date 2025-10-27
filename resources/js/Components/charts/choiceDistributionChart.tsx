import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  LabelList
} from 'recharts';

interface ChoiceDistributionData {
  choice_text: string;
  is_correct: boolean;
  selected_count: number;
}

interface ChoiceDistributionChartProps {
  data: ChoiceDistributionData[];
  title?: string; 
}

const CORRECT_COLOR = "#22c55e";   // success
const INCORRECT_COLOR = "#eab308"; // warning 

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload; 
    return (
      <div className="bg-background-dark bg-opacity-80 p-2 border border-gray-600 rounded shadow-lg text-foreground-dark text-sm">
        <p className={`font-semibold ${data.is_correct ? 'text-success' : ''}`}>{`${label}`}</p>
        <p>{`Selecionada: ${data.selected_count} vez(es)`}</p>
      </div>
    );
  }
  return null;
};

const renderXTick = (props: any) => {
    const { x, y, payload } = props;
    const maxChars = 15;
    const text = payload.value.length > maxChars
        ? `${payload.value.substring(0, maxChars)}...`
        : payload.value;

    return (
        <g transform={`translate(${x},${y})`}>
            <text x={0} y={0} dy={16} textAnchor="end" fill="#6b7280" transform="rotate(-35)" fontSize={10}>
                {text}
            </text>
        </g>
    );
};


const ChoiceDistributionChart: React.FC<ChoiceDistributionChartProps> = ({ data, title }) => {
  const maxCount = data.reduce((max, item) => Math.max(max, item.selected_count), 0);
  const yDomainMax = Math.ceil(maxCount * 1.1); 

  return (
    <div className="w-full h-72 bg-white dark:bg-slate-800 p-4 rounded-lg shadow"> 
      {title && (
        <h4 className="text-md font-semibold text-center text-foreground dark:text-foreground-dark mb-4">
            {title}
        </h4>
       )}
      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height="85%">
          <BarChart
            data={data}
            margin={{
              top: 5, right: 20, left: 0, bottom: 40, 
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#ccc" vertical={false}/>
            
            <XAxis 
              dataKey="choice_text" 
              height={50} 
              interval={0} 
              tick={renderXTick} 
              stroke="#9ca3af"
            />
            
            <YAxis 
              allowDecimals={false} 
              domain={[0, yDomainMax]} 
              tick={{ fontSize: 10, fill: '#6b7280' }} 
              stroke="#9ca3af"
            />
            
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(200, 200, 200, 0.1)' }}/>
            
            <Bar dataKey="selected_count" barSize={30}>
              <LabelList dataKey="selected_count" position="top" style={{ fontSize: '10px', fill: '#6b7280' }} />
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.is_correct ? CORRECT_COLOR : INCORRECT_COLOR} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ) : (
          <div className="flex items-center justify-center h-[calc(100%-40px)] text-gray-500">
              Nenhum dado de distribuição para exibir.
          </div>
      )}
    </div>
  );
};

export default ChoiceDistributionChart;