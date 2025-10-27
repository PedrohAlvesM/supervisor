import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList
} from 'recharts';

interface QuestionAccuracyData {
  question_id: number;
  label: string; 
  accuracy_rate: number;
  question_text?: string; 
}

interface QuestionAccuracyChartProps {
  data: QuestionAccuracyData[];
}

const BAR_COLOR = "#22c55e"; // success

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload; 
    return (
      <div className="bg-background-dark bg-opacity-80 p-3 border border-gray-600 rounded shadow-lg text-foreground-dark text-sm max-w-xs">
        <p className="font-semibold mb-1">{`Questão ${label}`}</p>
        {data.question_text && <p className="text-xs mb-2">{data.question_text}</p>}
        <p style={{ color: BAR_COLOR }}>{`Taxa de Acerto: ${data.accuracy_rate.toFixed(1)}%`}</p>
      </div>
    );
  }
  return null;
};

const renderCustomBarLabel = (props: any) => {
  const { x, y, width, height, value } = props; 
  const xOffset = 5; 
  const yOffset = height / 2; 

  if (width < 20 || value === 0) return null; 

  return (
    <text 
      x={x + width + xOffset} 
      y={y + yOffset} 
      dy={3} 
      fill="#333" 
      fontSize={10} 
      textAnchor="start" 
    >
      {`${Math.round(value)}%`} 
    </text>
  );
};


const QuestionAccuracyChart: React.FC<QuestionAccuracyChartProps> = ({ data }) => {
  const sortedData = [...data].sort((a, b) => a.accuracy_rate - b.accuracy_rate);

  return (
    <div className="w-full h-96 bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
      <h3 className="text-lg font-semibold text-center text-foreground dark:text-foreground-dark mb-4">
          Taxa de Acerto por Questão (%)
      </h3>
      {sortedData.length > 0 ? (
        <ResponsiveContainer width="100%" height="90%">
          <BarChart
            layout="vertical" 
            data={sortedData}
            margin={{
              top: 5, right: 45, left: 20, bottom: 5, 
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#ccc" horizontal={false}/> 
            
            <XAxis 
              type="number" 
              domain={[0, 100]} 
              tick={{ fontSize: 10, fill: '#6b7280' }} 
              stroke="#9ca3af" 
              unit="%" 
            />
            
            <YAxis 
              dataKey="label" 
              type="category" 
              width={60} 
              tick={{ fontSize: 10, fill: '#6b7280' }} 
              stroke="#9ca3af" 
            />
            
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(200, 200, 200, 0.1)' }}/>
            
            <Bar dataKey="accuracy_rate" fill={BAR_COLOR} barSize={15}> 
              <LabelList 
                dataKey="accuracy_rate" 
                position="right" 
                content={renderCustomBarLabel} 
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ) : (
          <div className="flex items-center justify-center h-[calc(100%-40px)] text-gray-500">
              Nenhum dado de questão para exibir.
          </div>
      )}
    </div>
  );
};

export default QuestionAccuracyChart;