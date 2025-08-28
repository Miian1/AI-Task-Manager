
import React, { useMemo } from 'react';
import { Task, Priority } from '../types';
import { motion } from 'framer-motion';
import { CheckCircle2, ListTodo, AlertTriangle, Zap } from 'lucide-react';

interface DashboardPageProps {
  tasks: Task[];
}

const priorityColors: Record<Priority, { bg: string; text: string; }> = {
    [Priority.Urgent]: { bg: 'bg-red-500', text: 'text-red-100' },
    [Priority.High]: { bg: 'bg-orange-500', text: 'text-orange-100' },
    [Priority.Medium]: { bg: 'bg-yellow-500', text: 'text-yellow-100' },
    [Priority.Low]: { bg: 'bg-blue-500', text: 'text-blue-100' },
};

export const DashboardPage: React.FC<DashboardPageProps> = ({ tasks }) => {
    const stats = useMemo(() => {
        const today = new Date().setHours(0, 0, 0, 0);
        const tasksDueToday = tasks.filter(t => new Date(t.dueDate).setHours(0, 0, 0, 0) === today);
        const completed = tasks.filter(t => t.status === 'done').length;
        const pending = tasks.length - completed;
        const urgentTasks = tasks.filter(t => t.priority === Priority.Urgent && t.status !== 'done');
        
        const priorityCounts = tasks.reduce((acc, task) => {
            acc[task.priority] = (acc[task.priority] || 0) + 1;
            return acc;
        }, {} as Record<Priority, number>);

        return { tasksDueToday, completed, pending, urgentTasks, priorityCounts, totalTasks: tasks.length };
    }, [tasks]);

    const priorityData = Object.entries(stats.priorityCounts) as [Priority, number][];

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard icon={ListTodo} title="Pending Tasks" value={stats.pending} color="blue" />
                <StatCard icon={CheckCircle2} title="Completed Tasks" value={stats.completed} color="green" />
                <StatCard icon={AlertTriangle} title="Tasks Due Today" value={stats.tasksDueToday.length} color="yellow" />
                <StatCard icon={Zap} title="Urgent Tasks" value={stats.urgentTasks.length} color="red" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Priority Breakdown */}
                <div className="lg:col-span-1 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                    <h2 className="text-xl font-semibold mb-4">Priority Breakdown</h2>
                    <div className="space-y-3">
                        {priorityData.length > 0 ? (
                            priorityData.map(([priority, count]) => (
                                <div key={priority}>
                                    <div className="flex justify-between mb-1">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{priority}</span>
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{count}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                                        <div 
                                            className={`${priorityColors[priority].bg} h-2.5 rounded-full`} 
                                            style={{ width: `${(count / stats.totalTasks) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))
                        ) : (
                           <p className="text-center text-gray-500 dark:text-gray-400 py-4">No tasks to analyze.</p> 
                        )}
                    </div>
                </div>

                {/* Urgent Tasks List */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                    <h2 className="text-xl font-semibold mb-4">Urgent & Upcoming</h2>
                    <ul className="space-y-3">
                        {stats.urgentTasks.length > 0 ? stats.urgentTasks.slice(0, 5).map(task => (
                            <li key={task.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <div>
                                    <p className="font-semibold">{task.title}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Due: {new Date(task.dueDate).toLocaleDateString()}</p>
                                </div>
                                <div className={`px-3 py-1 text-xs font-bold rounded-full ${priorityColors[task.priority].bg} ${priorityColors[task.priority].text}`}>
                                    {task.priority}
                                </div>
                            </li>
                        )) : (
                            <p className="text-center text-gray-500 dark:text-gray-400 py-8">No urgent tasks. Great job!</p>
                        )}
                    </ul>
                </div>
            </div>
        </motion.div>
    );
};


interface StatCardProps {
    icon: React.ElementType;
    title: string;
    value: number | string;
    color: 'blue' | 'green' | 'yellow' | 'red';
}

const StatCard: React.FC<StatCardProps> = ({ icon: Icon, title, value, color }) => {
    const colors = {
        blue: 'from-blue-400 to-blue-600',
        green: 'from-green-400 to-green-600',
        yellow: 'from-yellow-400 to-yellow-600',
        red: 'from-red-400 to-red-600',
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                <p className="text-3xl font-bold text-gray-800 dark:text-white">{value}</p>
            </div>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br ${colors[color]}`}>
                <Icon className="text-white" size={24} />
            </div>
        </div>
    );
};
