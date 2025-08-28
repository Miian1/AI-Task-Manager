
import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { TaskCard } from './TaskCard';
import { Task, Status } from '../types';

interface KanbanColumnProps {
  id: Status;
  title: string;
  tasks: Task[];
  onSelectTask: (task: Task) => void;
  onDeleteTask: (taskId: number) => void;
  onShowAIInsight: (task: Task) => void;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({ id, title, tasks, onSelectTask, onDeleteTask, onShowAIInsight }) => {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div className="flex flex-col w-80 flex-shrink-0">
      <div className="flex items-center justify-between mb-4 px-2">
        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300">{title}</h2>
        <span className="bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-sm font-medium px-2 py-1 rounded-full">
          {tasks.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className="bg-gray-100 dark:bg-gray-800/50 rounded-xl p-3 h-full overflow-y-auto space-y-3"
      >
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard 
                key={task.id} 
                task={task} 
                onSelectTask={onSelectTask}
                onDeleteTask={onDeleteTask}
                onShowAIInsight={onShowAIInsight}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};
