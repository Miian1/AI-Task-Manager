import React, { useState, useEffect } from 'react';

export const Clock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const formattedDate = time.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="text-center hidden lg:block">
      <p className="font-semibold text-lg text-gray-800 dark:text-gray-100">{formattedTime}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{formattedDate}</p>
    </div>
  );
};
