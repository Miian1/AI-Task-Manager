import React, { useState, useMemo } from 'react';
import { KanbanBoard } from '../components/KanbanBoard';
import { TaskFilters } from '../components/TaskFilters';
import { Task, Priority } from '../types';
import { motion } from 'framer-motion';

interface TasksPageProps {
  tasks: Task[];
  searchTerm: string;
  onUpdateTask: (taskId: number, updates: Partial<Task>) => void;
  onSelectTask: (task: Task) => void;
  onDeleteTask: (taskId: number) => void;
  onShowAIInsight: (task: Task) => void;
}

export const TasksPage: React.FC<TasksPageProps> = ({ tasks, searchTerm, onUpdateTask, onSelectTask, onDeleteTask, onShowAIInsight }) => {
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const categories = useMemo(() => {
    const allCategories = tasks.map(t => t.category).filter(Boolean);
    return ['all', ...Array.from(new Set(allCategories))];
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const searchMatch = searchTerm === '' ||
                          task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          task.description.toLowerCase().includes(searchTerm.toLowerCase());
      const priorityMatch = priorityFilter === 'all' || task.priority === priorityFilter;
      const categoryMatch = categoryFilter === 'all' || task.category === categoryFilter;
      return searchMatch && priorityMatch && categoryMatch;
    });
  }, [tasks, searchTerm, priorityFilter, categoryFilter]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col">
      <TaskFilters
        onPriorityChange={setPriorityFilter}
        onCategoryChange={setCategoryFilter}
        categories={categories}
        priorities={['all', ...Object.values(Priority)]}
      />
      <div className="flex-grow mt-4">
        <KanbanBoard 
            tasks={filteredTasks} 
            onUpdateTask={onUpdateTask} 
            onSelectTask={onSelectTask}
            onDeleteTask={onDeleteTask}
            onShowAIInsight={onShowAIInsight}
        />
      </div>
    </motion.div>
  );
};