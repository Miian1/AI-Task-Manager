
import React, { useState } from 'react';
import { Task, Priority } from '../types';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarPageProps {
  tasks: Task[];
}

const priorityColors: Record<Priority, string> = {
  [Priority.Low]: 'bg-blue-500',
  [Priority.Medium]: 'bg-yellow-500',
  [Priority.High]: 'bg-orange-500',
  [Priority.Urgent]: 'bg-red-500',
};

export const CalendarPage: React.FC<CalendarPageProps> = ({ tasks }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startDay = startOfMonth.getDay();
  const daysInMonth = endOfMonth.getDate();

  const days = Array.from({ length: startDay }, (_, i) => null).concat(
    Array.from({ length: daysInMonth }, (_, i) => i + 1)
  );

  const tasksByDate: { [key: string]: Task[] } = tasks.reduce((acc, task) => {
    const dateKey = new Date(task.dueDate).toDateString();
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(task);
    return acc;
  }, {} as { [key: string]: Task[] });

  const changeMonth = (offset: number) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + offset);
      return newDate;
    });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </h1>
        <div className="flex gap-2">
          <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"><ChevronLeft /></button>
          <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"><ChevronRight /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center font-semibold text-gray-600 dark:text-gray-300">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day} className="py-2">{day}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1 flex-1">
        {days.map((day, index) => {
          const date = day ? new Date(currentDate.getFullYear(), currentDate.getMonth(), day) : null;
          const dateKey = date ? date.toDateString() : '';
          const dayTasks = tasksByDate[dateKey] || [];
          const isToday = date?.toDateString() === new Date().toDateString();

          return (
            <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-2 flex flex-col">
              {day && (
                <div className={`font-bold self-start mb-2 w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-blue-500 text-white' : ''}`}>
                  {day}
                </div>
              )}
              <div className="space-y-1 overflow-y-auto">
                {dayTasks.map(task => (
                  <div key={task.id} className={`p-1 rounded text-white text-xs truncate ${priorityColors[task.priority]}`} title={task.title}>
                    {task.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
