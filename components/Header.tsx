import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, Bot, User as UserIcon } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { Profile, Session, Notification } from '../types';
import { supabase } from '../services/supabaseClient';
import { Clock } from './Clock';
import { NotificationDropdown } from './NotificationDropdown';

interface HeaderProps {
    onToggleAIAssistant: () => void;
    profile: Profile | null;
    session: Session | null;
    searchTerm: string;
    onSearchChange: (value: string) => void;
    notifications: Notification[];
    onMarkNotificationsAsRead: () => void;
}

const ProfileDropdown: React.FC<{ profile: Profile | null; session: Session | null; onClose: () => void; }> = ({ profile, session, onClose }) => {
    const handleLogout = async () => {
        await supabase.auth.signOut();
        onClose();
        window.location.hash = '#/login';
    };
    
    const handleNavigateToProfile = () => {
        window.location.hash = '#/profile';
        onClose();
    };

    return (
        <div className="absolute top-12 right-0 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 w-64 z-50">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <p className="font-semibold text-gray-800 dark:text-white truncate">{profile?.full_name || 'User'}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{session?.user.email}</p>
            </div>
            <div className="p-2">
                <button onClick={handleNavigateToProfile} className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                    <UserIcon size={16} />
                    <span>Manage Profile</span>
                </button>
                <button 
                    onClick={handleLogout}
                    className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm rounded-md text-red-500 hover:bg-red-50 dark:hover:bg-red-900/50"
                >
                    <Bot size={16} />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export const Header: React.FC<HeaderProps> = ({ 
    onToggleAIAssistant, 
    profile, 
    session,
    searchTerm,
    onSearchChange,
    notifications,
    onMarkNotificationsAsRead
}) => {
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const profileDropdownRef = useRef<HTMLDivElement>(null);
    const notificationRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
                setIsProfileDropdownOpen(false);
            }
            if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
                setIsNotificationOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onSearchChange(e.target.value);
        if (window.location.hash !== '#/tasks' && e.target.value) {
            window.location.hash = '#/tasks';
        }
    };

    const handleBellClick = () => {
        setIsNotificationOpen(prev => !prev);
        if (!isNotificationOpen) {
            onMarkNotificationsAsRead();
        }
    };
    
    const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="flex-shrink-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between gap-4">
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={handleSearchChange}
          className="w-full bg-gray-100 dark:bg-gray-700 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <Clock />

      <div className="flex items-center space-x-2 sm:space-x-4">
        <ThemeToggle />
        <button 
          onClick={onToggleAIAssistant}
          className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          aria-label="Toggle AI Assistant"
        >
          <Bot className="text-gray-500 dark:text-gray-400" size={22} />
        </button>

        <div className="relative" ref={notificationRef}>
            <button onClick={handleBellClick} className="relative p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              <Bell className="text-gray-500 dark:text-gray-400" size={22} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-gray-800" />
              )}
            </button>
            {isNotificationOpen && <NotificationDropdown notifications={notifications} />}
        </div>
        
        <div className="relative" ref={profileDropdownRef}>
            <button onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)} className="w-10 h-10 rounded-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="User Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                    <UserIcon className="text-gray-500 dark:text-gray-400" />
                </div>
              )}
            </button>
            {isProfileDropdownOpen && <ProfileDropdown profile={profile} session={session} onClose={() => setIsProfileDropdownOpen(false)} />}
        </div>
      </div>
    </header>
  );
};