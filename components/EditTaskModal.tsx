import React, { useState, FormEvent, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Trash2 } from 'lucide-react';
import { Task, Status, Priority } from '../types';
import { suggestTaskDetails } from '../services/aiService';

interface EditTaskModalProps {
  task: Task;
  onClose: () => void;
  onUpdateTask: (taskId: number, updates: Partial<Task>) => void;
  onDeleteTask: (taskId: number) => void;
}

export const EditTaskModal: React.FC<EditTaskModalProps> = ({ task, onClose, onUpdateTask, onDeleteTask }) => {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [status, setStatus] = useState<Status>(task.status);
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [dueDate, setDueDate] = useState(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');
  const [category, setCategory] = useState(task.category);
  const [isSuggesting, setIsSuggesting] = useState(false);

  useEffect(() => {
    setTitle(task.title);
    setDescription(task.description);
    setStatus(task.status);
    setPriority(task.priority);
    setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');
    setCategory(task.category);
  }, [task]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title) return;
    const updates: Partial<Task> = {
        title,
        description,
        status,
        priority,
        dueDate,
        category,
    };
    onUpdateTask(task.id, updates);
    onClose();
  };

  const handleDelete = () => {
    onDeleteTask(task.id);
  };

  const handleAISuggest = async () => {
    if (!title && !description) return;
    setIsSuggesting(true);
    try {
      const suggestion = await suggestTaskDetails(title, description);
      if (suggestion) {
        setPriority(suggestion.priority);
        setCategory(suggestion.category);
        setDueDate(new Date(suggestion.dueDate).toISOString().split('T')[0]);
      }
    } catch (error) {
      console.error("AI suggestion failed:", error);
    } finally {
      setIsSuggesting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -30 }}
        className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-lg p-6 shadow-2xl"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Edit Task</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
            <X size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Task Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-3 bg-gray-100 dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <textarea
            placeholder="Description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-3 bg-gray-100 dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-24"
          />

          <div className="grid grid-cols-2 gap-4">
            <select value={priority} onChange={e => setPriority(e.target.value as Priority)} className="w-full p-3 bg-gray-100 dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <input
                type="text"
                placeholder="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-3 bg-gray-100 dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full p-3 bg-gray-100 dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <div className="flex justify-between items-center pt-4">
            <button
                type="button"
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/50 rounded-lg hover:bg-red-200 dark:hover:bg-red-900 transition-colors"
            >
                <Trash2 size={16} />
                Delete
            </button>
            <div className="flex items-center gap-4">
                <button
                    type="button"
                    onClick={handleAISuggest}
                    disabled={isSuggesting}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/50 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900 disabled:opacity-50 transition-colors"
                >
                    {isSuggesting ? 'Thinking...' : 'AI Suggest'}
                    <Sparkles size={16} />
                </button>
                <button type="submit" className="px-6 py-2 bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold rounded-lg shadow-md hover:scale-105 transition-transform">
                    Save Changes
                </button>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
};