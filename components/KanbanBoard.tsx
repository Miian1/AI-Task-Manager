import React, { useMemo } from 'react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { KanbanColumn } from './KanbanColumn';
import { KANBAN_COLUMNS } from '../constants';
import { Task, Status } from '../types';

interface KanbanBoardProps {
  tasks: Task[];
  onUpdateTask: (taskId: number, updates: Partial<Task>) => void;
  onSelectTask: (task: Task) => void;
  onDeleteTask: (taskId: number) => void;
  onShowAIInsight: (task: Task) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ tasks, onUpdateTask, onSelectTask, onDeleteTask, onShowAIInsight }) => {
  const sensors = useSensors(useSensor(PointerSensor));

  const columns = useMemo(() => KANBAN_COLUMNS.map(col => col.id), []);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const activeId = active.id as number;
    const activeTask = tasks.find(t => t.id === activeId);

    if (!activeTask) return;

    // Handle dropping on a column
    const overIdIsColumn = columns.includes(over.id as Status);
    if (overIdIsColumn) {
        const newStatus = over.id as Status;
        if (activeTask.status !== newStatus) {
            onUpdateTask(activeId, { status: newStatus });
        }
        return;
    }

    // Handle dropping on another task (moving to its column)
    const overIdIsTask = tasks.some(t => t.id === over.id);
    if (overIdIsTask) {
        const overTask = tasks.find(t => t.id === over.id);
        if (overTask && activeTask.status !== overTask.status) {
            onUpdateTask(activeId, { status: overTask.status });
        }
    }
  };

  return (
    <div className="flex gap-6 h-full w-full overflow-x-auto">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={columns} strategy={horizontalListSortingStrategy}>
          {KANBAN_COLUMNS.map((column) => (
            <KanbanColumn
              key={column.id}
              id={column.id}
              title={column.title}
              tasks={tasks.filter((task) => task.status === column.id)}
              onSelectTask={onSelectTask}
              onDeleteTask={onDeleteTask}
              onShowAIInsight={onShowAIInsight}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
};
