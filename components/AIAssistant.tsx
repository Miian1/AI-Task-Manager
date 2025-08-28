import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Bot, Send, Sparkles } from 'lucide-react';
import { Task } from '../types';
import { processNaturalLanguageQuery } from '../services/aiService';

interface AIAssistantProps {
    tasks: Task[];
    onSelectTask: (task: Task) => void;
    onDeleteRequest: (taskId: number) => void;
    onShowAIInsight: (task: Task) => void;
}

type Message = {
    role: 'user' | 'ai';
    content: string;
};

export const AIAssistant: React.FC<AIAssistantProps> = ({ tasks, onSelectTask, onDeleteRequest, onShowAIInsight }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setMessages([{ role: 'ai', content: "Hello! How can I help you manage your tasks today? Try asking me to 'delete the weekly report task' or 'give me a roadmap for the deployment task'."}])
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const handleSendMessage = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        const aiAction = await processNaturalLanguageQuery(input, tasks);

        if (aiAction) {
            let aiResponseMessage: Message | null = null;
            
            // Find the task, matching case-insensitively
            const findTaskByTitle = (title: string): Task | undefined => {
                return tasks.find(t => t.title.trim().toLowerCase() === title.trim().toLowerCase());
            };

            switch (aiAction.action) {
                case 'chat':
                    aiResponseMessage = { role: 'ai', content: aiAction.response };
                    break;
                case 'delete': {
                    const task = findTaskByTitle(aiAction.taskTitle);
                    if (task) {
                        onDeleteRequest(task.id);
                        aiResponseMessage = { role: 'ai', content: `Okay, I've initiated the deletion process for "${task.title}". Please confirm.` };
                    } else {
                        aiResponseMessage = { role: 'ai', content: `Sorry, I couldn't find a task named "${aiAction.taskTitle}".` };
                    }
                    break;
                }
                case 'edit': {
                    const task = findTaskByTitle(aiAction.taskTitle);
                    if (task) {
                        onSelectTask(task);
                        aiResponseMessage = { role: 'ai', content: `Sure, opening the editor for "${task.title}".` };
                    } else {
                        aiResponseMessage = { role: 'ai', content: `Sorry, I couldn't find a task named "${aiAction.taskTitle}".` };
                    }
                    break;
                }
                case 'insight': {
                    const task = findTaskByTitle(aiAction.taskTitle);
                    if (task) {
                        onShowAIInsight(task);
                        aiResponseMessage = { role: 'ai', content: `Generating insights for "${task.title}" now.` };
                    } else {
                        aiResponseMessage = { role: 'ai', content: `Sorry, I couldn't find a task named "${aiAction.taskTitle}".` };
                    }
                    break;
                }
            }
            if (aiResponseMessage) {
                setMessages(prev => [...prev, aiResponseMessage!]);
            }
        } else {
            setMessages(prev => [...prev, { role: 'ai', content: "I'm having trouble connecting right now. Please try again in a moment." }]);
        }

        setIsLoading(false);
    };

    return (
        <motion.aside 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', ease: 'easeInOut', duration: 0.4 }}
            className="absolute top-0 right-0 h-full w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col z-40"
        >
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
                <Bot className="text-purple-500" />
                <h2 className="font-semibold text-lg">AI Assistant</h2>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`p-3 rounded-xl max-w-xs ${msg.role === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>
                           {msg.content}
                        </div>
                    </div>
                ))}
                {isLoading && (
                     <div className="flex justify-start">
                        <div className="p-3 rounded-xl bg-gray-200 dark:bg-gray-700 flex items-center gap-2">
                           <Sparkles className="animate-pulse text-purple-500" size={16}/>
                           <span>Thinking...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="relative">
                    <input 
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Ask AI..."
                        disabled={isLoading}
                        className="w-full bg-gray-100 dark:bg-gray-700 rounded-lg pl-4 pr-10 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                    />
                    <button onClick={handleSendMessage} disabled={isLoading} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-500 hover:text-blue-500 disabled:opacity-50">
                        <Send size={20}/>
                    </button>
                </div>
            </div>
        </motion.aside>
    );
};