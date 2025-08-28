import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import { Session, ToastType } from '../types';
import { motion } from 'framer-motion';

interface ProfilePageProps {
  session: Session | null;
  onProfileUpdate: () => void;
  showToast: (message: string, type: ToastType) => void;
}

// Avatars that will be sourced from the local /assets/ folder.
// Ensure you have these files in your public/assets/ directory.
const AVATAR_ASSETS = [
    '/assets/avatar-1.png',
    '/assets/avatar-2.png',
    '/assets/avatar-3.png',
    '/assets/avatar-4.png',
    '/assets/avatar-5.png',
    '/assets/avatar-6.png',
    '/assets/avatar-7.png',
    '/assets/avatar-8.png',
];

export const ProfilePage: React.FC<ProfilePageProps> = ({ session, onProfileUpdate, showToast }) => {
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  
  useEffect(() => {
    const getProfile = async () => {
      if (!session) return;
      setLoading(true);
      const { user } = session;
      const { data, error } = await supabase
        .from('profiles')
        .select(`full_name, avatar_url`)
        .eq('id', user.id)
        .single();
      
      if (error) {
        console.warn(error);
      } else if (data) {
        setFullName(data.full_name || '');
        setSelectedAvatar(data.avatar_url);
      }
      setLoading(false);
    };
    getProfile();
  }, [session]);

  const updateProfile = async () => {
    if (!session) return;
    setLoading(true);
    const { user } = session;
    const updates = {
      id: user.id,
      full_name: fullName,
      avatar_url: selectedAvatar,
      updated_at: new Date(),
    };
    const { error } = await supabase.from('profiles').upsert(updates);
    if (error) {
      showToast(error.message, 'error');
    } else {
        showToast('Profile updated successfully!', 'success');
        onProfileUpdate(); // Trigger profile refresh in App.tsx
    }
    setLoading(false);
  };
  
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Manage Profile</h1>
      
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-md space-y-6">
        <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2 text-center">Choose your Avatar</label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-4">
                {AVATAR_ASSETS.map((avatar, index) => (
                    <button 
                        key={index}
                        onClick={() => setSelectedAvatar(avatar)}
                        className={`w-16 h-16 rounded-full focus:outline-none transition-all duration-200 ${selectedAvatar === avatar ? 'ring-4 ring-blue-500 ring-offset-2 ring-offset-white dark:ring-offset-gray-800' : 'ring-2 ring-transparent hover:ring-gray-300 dark:hover:ring-gray-600'}`}
                    >
                        <img src={avatar} alt={`Avatar ${index + 1}`} className="w-full h-full rounded-full object-cover bg-gray-200 dark:bg-gray-700" />
                    </button>
                ))}
            </div>
        </div>
        
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Email Address</label>
          <input id="email" type="text" value={session?.user.email} disabled className="w-full p-2 bg-gray-100 dark:bg-gray-700 rounded-lg cursor-not-allowed opacity-70" />
        </div>
        
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Full Name</label>
          <input
            id="fullName"
            type="text"
            value={fullName || ''}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full p-2 bg-gray-100 dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <button onClick={updateProfile} disabled={loading} className="w-full p-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50">
            {loading ? 'Saving...' : 'Update Profile'}
          </button>
        </div>
      </div>
    </motion.div>
  );
};