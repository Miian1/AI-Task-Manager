import React from 'react';
import { motion } from 'framer-motion';
import { Task } from '../types';
import { AIAssistant } from '../components/AIAssistant';

interface AIAssistantPageProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
  onDeleteRequest: (taskId: number) => void;
  onShowAIInsight: (task: Task) => void;
}

export const AIAssistantPage: React.FC<AIAssistantPageProps> = ({ tasks, onSelectTask, onDeleteRequest, onShowAIInsight }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="h-full flex flex-col"
    >
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">AI Assistant</h1>
      <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
        {/* The AIAssistant component is designed to be self-contained and can be reused here */}
        {/* We strip its motion and outer styling by wrapping it */}
        <div className="h-full [&>aside]:w-full [&>aside]:relative [&>aside]:border-none [&>aside]:shadow-none">
            <AIAssistant 
                tasks={tasks}
                onSelectTask={onSelectTask}
                onDeleteRequest={onDeleteRequest}
                onShowAIInsight={onShowAIInsight}
            />
        </div>
      </div>
    </motion.div>
  );
};