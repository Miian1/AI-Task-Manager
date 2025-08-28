import React from 'react';

interface TaskFiltersProps {
  onPriorityChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  categories: string[];
  priorities: string[];
}

export const TaskFilters: React.FC<TaskFiltersProps> = ({
  onPriorityChange,
  onCategoryChange,
  categories,
  priorities
}) => {
  return (
    <div className="flex flex-col md:flex-row gap-4 items-center p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md justify-end">
      <div className="flex gap-4 w-full md:w-auto">
        <select
          onChange={(e) => onPriorityChange(e.target.value)}
          className="w-full md:w-auto p-2 bg-gray-100 dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 capitalize"
          aria-label="Filter by priority"
        >
          {priorities.map(p => (
            <option key={p} value={p}>{p === 'all' ? 'All Priorities' : p}</option>
          ))}
        </select>
        <select
          onChange={(e) => onCategoryChange(e.target.value)}
          className="w-full md:w-auto p-2 bg-gray-100 dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 capitalize"
          aria-label="Filter by category"
        >
          {categories.map(c => (
            <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>
          ))}
        </select>
      </div>
    </div>
  );
};