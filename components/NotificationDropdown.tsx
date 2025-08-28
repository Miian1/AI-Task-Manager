import React from 'react';
import { motion } from 'framer-motion';
import { Notification } from '../types';

interface NotificationDropdownProps {
  notifications: Notification[];
}

const timeSince = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return "just now";
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ notifications }) => {
  const sortedNotifications = [...notifications].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  return (
    <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -10 }}
        className="absolute top-14 right-0 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 w-80 z-50 overflow-hidden"
    >
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-white">Notifications</h3>
        </div>
        <div className="max-h-96 overflow-y-auto">
            {sortedNotifications.length > 0 ? (
                sortedNotifications.map(notif => (
                    <div key={notif.id} className="p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <p className="text-sm text-gray-700 dark:text-gray-200">{notif.message}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{timeSince(notif.timestamp)}</p>
                    </div>
                ))
            ) : (
                <div className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">
                    You're all caught up!
                </div>
            )}
        </div>
    </motion.div>
  );
};
