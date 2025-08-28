import React, { useState, useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task, Priority } from '../types';
import { Calendar, Tag, MoreVertical, Edit, Trash2, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface TaskCardProps {
  task: Task;
  onSelectTask: (task: Task) => void;
  onDeleteTask: (taskId: number) => void;
  onShowAIInsight: (task: Task) => void;
}

const priorityColors: Record<Priority, string> = {
  [Priority.Low]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  [Priority.Medium]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  [Priority.High]: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
  [Priority.Urgent]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

export const TaskCard: React.FC<TaskCardProps> = ({ task, onSelectTask, onDeleteTask, onShowAIInsight }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id });
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isOverdue = new Date(task.dueDate) < new Date();

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      whileHover={{ scale: 1.03 }}
      className={`relative bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 cursor-grab active:cursor-grabbing ${isMenuOpen ? 'z-10' : 'z-0'}`}
    >
      <div className="flex justify-between items-start">
        <div className="flex-grow">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 pr-2">{task.title}</h3>
        </div>
        
        <div className="relative flex-shrink-0" ref={menuRef}>
            <button 
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                    e.stopPropagation(); 
                    setIsMenuOpen(!isMenuOpen);
                }}
                className="p-1 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none"
            >
                <MoreVertical size={18} />
            </button>
            {isMenuOpen && (
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    className="absolute top-full right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-20"
                >
                    <div className="p-1">
                        <button onPointerDown={e => e.stopPropagation()} onClick={() => { onSelectTask(task); setIsMenuOpen(false); }} className="w-full text-left flex items-center gap-2 p-2 text-sm rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                            <Edit size={14} /> Edit Task
                        </button>
                        <button onPointerDown={e => e.stopPropagation()} onClick={() => { onShowAIInsight(task); setIsMenuOpen(false); }} className="w-full text-left flex items-center gap-2 p-2 text-sm rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                            <Sparkles size={14} /> AI Insights
                        </button>
                        <div className="h-px bg-gray-200 dark:bg-gray-700 my-1"></div>
                        <button onPointerDown={e => e.stopPropagation()} onClick={() => { onDeleteTask(task.id); setIsMenuOpen(false); }} className="w-full text-left flex items-center gap-2 p-2 text-sm text-red-500 rounded hover:bg-red-50 dark:hover:bg-red-900/50">
                            <Trash2 size={14} /> Delete Task
                        </button>
                    </div>
                </motion.div>
            )}
        </div>
      </div>
      
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 line-clamp-2">{task.description}</p>
      <div className="flex justify-between items-center mt-4 text-xs text-gray-500 dark:text-gray-400">
        <div className="flex items-center gap-1">
          <Tag size={12} />
          <span>{task.category}</span>
        </div>
        <div className={`flex items-center gap-1 ${isOverdue ? 'text-red-500' : ''}`}>
          <Calendar size={12} />
          <span>{new Date(task.dueDate).toLocaleDateString()}</span>
        </div>
      </div>
    </motion.div>
  );
};