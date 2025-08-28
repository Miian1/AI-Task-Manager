
import React, { useState } from 'react';
import { LayoutDashboard, CheckSquare, Calendar, Bot, Settings, LucideIcon } from 'lucide-react';
import { Page } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface NavItemProps {
  icon: LucideIcon;
  label: string;
  page: Page;
  active?: boolean;
  isExpanded: boolean;
}

const NavItem: React.FC<NavItemProps> = ({ icon: Icon, label, page, active, isExpanded }) => {
  const handleNavigate = () => {
    window.location.hash = `#/${page}`;
  };

  return (
    <button
      onClick={handleNavigate}
      className={`flex items-center w-full text-left p-3 my-1 rounded-lg transition-colors duration-200 ${
        active
          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md'
          : 'text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
      }`}
    >
      <Icon size={20} className="flex-shrink-0" />
      <AnimatePresence>
        {isExpanded && (
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2, ease: "easeIn" }}
            className="ml-4 font-medium whitespace-nowrap"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
};

interface SidebarProps {
    activePage: Page | 'profile';
}

export const Sidebar: React.FC<SidebarProps> = ({ activePage }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const sidebarVariants = {
    expanded: { width: '16rem' }, // w-64
    collapsed: { width: '5rem' }  // w-20
  };

  return (
    <motion.aside
      variants={sidebarVariants}
      initial="collapsed"
      animate={isExpanded ? 'expanded' : 'collapsed'}
      transition={{ type: 'spring', stiffness: 400, damping: 40 }}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
      className="flex-shrink-0 bg-white dark:bg-gray-800 p-4 border-r border-gray-200 dark:border-gray-700 hidden md:flex flex-col overflow-hidden"
    >
      <div className="flex items-center mb-8 h-10">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <CheckSquare className="text-white" size={24}/>
        </div>
        <AnimatePresence>
            {isExpanded && (
                <motion.h1 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2, delay: 0.1 }}
                    className="text-xl font-bold ml-3 text-gray-800 dark:text-white whitespace-nowrap"
                >
                    TaskFlow
                </motion.h1>
            )}
        </AnimatePresence>
      </div>
      <nav>
        <NavItem isExpanded={isExpanded} page="dashboard" icon={LayoutDashboard} label="Dashboard" active={activePage === 'dashboard'} />
        <NavItem isExpanded={isExpanded} page="tasks" icon={CheckSquare} label="Tasks" active={activePage === 'tasks'} />
        <NavItem isExpanded={isExpanded} page="calendar" icon={Calendar} label="Calendar" active={activePage === 'calendar'} />
        <NavItem isExpanded={isExpanded} page="ai-assistant" icon={Bot} label="AI Assistant" active={activePage === 'ai-assistant'} />
        <NavItem isExpanded={isExpanded} page="settings" icon={Settings} label="Settings" active={activePage === 'settings'} />
      </nav>
    </motion.aside>
  );
};
