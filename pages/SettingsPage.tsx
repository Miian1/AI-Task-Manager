import React from 'react';
import { motion } from 'framer-motion';
import { ThemeToggle } from '../components/ThemeToggle';
import { User, Bell, Palette, Lock } from 'lucide-react';

const SettingsSection: React.FC<{ title: string; icon: React.ElementType; children: React.ReactNode }> = ({ title, icon: Icon, children }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
        <div className="flex items-center gap-3 mb-4">
            <Icon className="text-blue-500" size={24} />
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">{title}</h2>
        </div>
        <div className="space-y-4">
            {children}
        </div>
    </div>
);


export const SettingsPage: React.FC = () => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Settings</h1>
      
      <SettingsSection title="Profile" icon={User}>
        <p className="text-gray-600 dark:text-gray-300">
            Your user profile information is managed on the profile page.
        </p>
        <button 
            onClick={() => window.location.hash = '#/profile'}
            className="inline-block px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors"
        >
            Go to Profile
        </button>
      </SettingsSection>
      
      <SettingsSection title="Preferences" icon={Palette}>
        <div className="flex items-center justify-between">
            <span className="font-medium">Theme</span>
            <div className="flex items-center gap-2">
                <span>Light</span>
                <ThemeToggle />
                <span>Dark</span>
            </div>
        </div>
      </SettingsSection>

      <SettingsSection title="Notifications" icon={Bell}>
        <div className="flex items-center justify-between">
            <p>Email notifications for due dates</p>
            <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
            </label>
        </div>
      </SettingsSection>

      <SettingsSection title="Security" icon={Lock}>
        <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 font-semibold rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            Change Password
        </button>
      </SettingsSection>

    </motion.div>
  );
};