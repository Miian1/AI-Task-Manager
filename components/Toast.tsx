import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { ToastType } from '../types';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
}

const toastConfig = {
  success: {
    icon: CheckCircle,
    bg: 'bg-green-500',
    hoverBg: 'hover:bg-green-600',
  },
  error: {
    icon: AlertCircle,
    bg: 'bg-red-500',
    hoverBg: 'hover:bg-red-600',
  },
  info: {
    icon: Info,
    bg: 'bg-blue-500',
    hoverBg: 'hover:bg-blue-600',
  },
};

export const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const config = toastConfig[type];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.9 }}
      className={`fixed top-5 right-5 ${config.bg} text-white px-4 py-3 rounded-lg shadow-lg z-50 flex items-center gap-3`}
    >
      <Icon size={20} />
      <span>{message}</span>
      <button onClick={onClose} className={`ml-auto p-1 rounded-full ${config.hoverBg}`}>
        <X size={18} />
      </button>
    </motion.div>
  );
};
