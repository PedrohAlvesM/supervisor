import React from 'react';

interface KpiCardProps {
  label: string;
  value: string | number;
  unit?: string; // %, m, km, etc
}

const KpiCard: React.FC<KpiCardProps> = ({ label, value, unit }) => {
  return (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 text-center">
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
        {label}
      </p>
      <p className="text-3xl font-bold text-main dark:text-blue-300">
        {value}{unit && <span className="text-lg font-normal">{unit}</span>}
      </p>
    </div>
  );
};

export default KpiCard;