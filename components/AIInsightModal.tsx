import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, BrainCircuit } from 'lucide-react';
import { Task } from '../types';
import { getAIInsightForTask } from '../services/aiService';

interface AIInsightModalProps {
  task: Task;
  onClose: () => void;
}

export const AIInsightModal: React.FC<AIInsightModalProps> = ({ task, onClose }) => {
  const [insight, setInsight] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchInsight = async () => {
      setIsLoading(true);
      const result = await getAIInsightForTask(task);
      setInsight(result);
      setIsLoading(false);
    };
    if (task) {
      fetchInsight();
    }
  }, [task]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -30 }}
        className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-2xl p-6 shadow-2xl flex flex-col max-h-[90vh]"
      >
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <BrainCircuit className="text-purple-500 flex-shrink-0" size={24} />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white truncate">AI Insight: {task.title}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
            <X size={24} />
          </button>
        </div>
        <div className="flex-grow overflow-y-auto pr-2 text-gray-700 dark:text-gray-300">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
              <Sparkles className="animate-pulse" size={32} />
              <p className="mt-2">Generating insights for your task...</p>
            </div>
          ) : (
            <div className="whitespace-pre-wrap font-sans">{insight}</div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
