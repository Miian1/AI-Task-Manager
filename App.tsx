import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { AddTaskModal } from './components/AddTaskModal';
import { EditTaskModal } from './components/EditTaskModal';
import { AIAssistant } from './components/AIAssistant';
import { Plus } from 'lucide-react';
import { Task, Page, Status, Session, Profile, ToastType, Notification } from './types';
import { AnimatePresence } from 'framer-motion';
import { supabase } from './services/supabaseClient';
import { Toast } from './components/Toast';

import { DashboardPage } from './pages/DashboardPage';
import { TasksPage } from './pages/TasksPage';
import { CalendarPage } from './pages/CalendarPage';
import { AIAssistantPage } from './pages/AIAssistantPage';
import { SettingsPage } from './pages/SettingsPage';
import { AuthPage } from './pages/AuthPage';
import { ProfilePage } from './pages/ProfilePage';
import { ConfirmationModal } from './components/ConfirmationModal';
import { AIInsightModal } from './components/AIInsightModal';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskToConfirmDelete, setTaskToConfirmDelete] = useState<Task | null>(null);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [taskForAIInsight, setTaskForAIInsight] = useState<Task | null>(null);
  const [activePage, setActivePage] = useState<Page | 'profile'>('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      }
    );

    return () => authListener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const page = (window.location.hash.replace('#/', '') || 'dashboard') as Page | 'profile';
      setActivePage(page);
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Initial page load

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);
  
  const fetchProfile = async (currentSession: Session) => {
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', currentSession.user.id)
      .single();
    
    if (profileError) console.error('Error fetching profile:', profileError);
    else setProfile(profileData);
  };

  useEffect(() => {
    if (session) {
      const fetchInitialData = async () => {
        setIsLoading(true);
        await fetchProfile(session);

        const { data: tasksData, error: tasksError } = await supabase
          .from('tasks')
          .select('*')
          .eq('user_id', session.user.id)
          .order('id', { ascending: true });
        
        if (tasksError) console.error("Error fetching tasks:", tasksError);
        else setTasks(tasksData as Task[]);

        setIsLoading(false);
      };

      fetchInitialData();

      const channel = supabase.channel(`public:tasks:user_id=eq.${session.user.id}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'tasks', filter: `user_id=eq.${session.user.id}` },
          (payload) => {
            if (payload.eventType === 'INSERT') {
                setTasks(currentTasks => {
                    if (currentTasks.some(t => t.id === (payload.new as Task).id)) return currentTasks;
                    return [...currentTasks, payload.new as Task];
                });
            }
            if (payload.eventType === 'UPDATE') {
              setTasks(currentTasks => 
                currentTasks.map(task => 
                  task.id === payload.new.id ? { ...payload.new } as Task : task
                )
              );
            }
            if (payload.eventType === 'DELETE') {
              setTasks(currentTasks => 
                currentTasks.filter(task => task.id !== (payload.old as any).id)
              );
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } else {
      setTasks([]);
      setProfile(null);
      setIsLoading(false);
    }
  }, [session]);

  const addNotification = (message: string) => {
    const newNotification: Notification = {
      id: `notif-${Date.now()}`,
      message,
      timestamp: new Date(),
      read: false,
    };
    setNotifications(prev => [newNotification, ...prev].slice(0, 20)); // Keep last 20
  };

  const markNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const addTask = async (task: Omit<Task, 'id' | 'user_id' | 'created_at'>) => {
    if (!session) return;
    const taskToInsert = { ...task, status: task.status || Status.Todo, user_id: session.user.id };
    
    const { data: newTask, error } = await supabase.from('tasks').insert(taskToInsert).select().single();
    
    if (error) {
        console.error("Error adding task:", error);
        showToast('Failed to add task.', 'error');
    } else if (newTask) {
        setTasks(currentTasks => [...currentTasks, newTask as Task]);
        setIsModalOpen(false);
        showToast('Task added successfully!', 'success');
        addNotification(`New task added: "${newTask.title}"`);
    }
  };
  
  const updateTask = async (taskId: number, updates: Partial<Task>) => {
    const originalTasks = [...tasks];
    const taskToUpdate = originalTasks.find(t => t.id === taskId);
    if (!taskToUpdate) return;
    
    // Optimistic UI update
    setTasks(currentTasks => currentTasks.map(t => t.id === taskId ? {...t, ...updates} : t));

    const { error } = await supabase.from('tasks').update(updates).eq('id', taskId);
    
    if (error) {
        console.error("Error updating task:", error);
        setTasks(originalTasks); // Revert on error
        showToast('Failed to update task.', 'error');
    } else {
        const isStatusChange = updates.status && taskToUpdate.status !== updates.status;
        if (isStatusChange) {
            addNotification(`"${taskToUpdate.title}" moved to ${updates.status}.`);
        } else {
            addNotification(`"${taskToUpdate.title}" was updated.`);
            showToast('Task updated successfully!', 'success');
        }
    }
  };

  const handleDeleteRequest = (taskId: number) => {
    const taskToDelete = tasks.find(t => t.id === taskId);
    if (taskToDelete) {
        setIsEditModalOpen(false);
        setTaskToConfirmDelete(taskToDelete);
    }
  };

  const confirmDeleteTask = async () => {
    if (!taskToConfirmDelete) return;

    const taskId = taskToConfirmDelete.id;
    const originalTasks = tasks;
    
    setTasks(currentTasks => currentTasks.filter(t => t.id !== taskId));
    setTaskToConfirmDelete(null);

    const { error } = await supabase.from('tasks').delete().eq('id', taskId);

    if (error) {
        console.error("Error deleting task:", error);
        setTasks(originalTasks);
        showToast('Failed to delete task.', 'error');
    } else {
        showToast('Task deleted.', 'info');
        addNotification(`Task "${taskToConfirmDelete.title}" was deleted.`);
    }
  };

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type });
  };
  
  const handleProfileUpdate = () => {
    if (session) fetchProfile(session);
  };
  
  const handleSelectTask = (task: Task) => {
    setSelectedTask(task);
    setIsEditModalOpen(true);
  };
  
  const handleShowAIInsight = (task: Task) => {
    setTaskForAIInsight(task);
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage tasks={tasks} />;
      case 'tasks':
        return <TasksPage 
                    tasks={tasks} 
                    searchTerm={searchTerm}
                    onUpdateTask={updateTask} 
                    onSelectTask={handleSelectTask} 
                    onDeleteTask={handleDeleteRequest}
                    onShowAIInsight={handleShowAIInsight}
                />;
      case 'calendar':
        return <CalendarPage tasks={tasks} />;
      case 'ai-assistant':
        return <AIAssistantPage 
                    tasks={tasks} 
                    onSelectTask={handleSelectTask}
                    onDeleteRequest={handleDeleteRequest}
                    onShowAIInsight={handleShowAIInsight}
                />;
      case 'settings':
        return <SettingsPage />;
       case 'profile':
        return <ProfilePage key={session?.user.id} session={session} onProfileUpdate={handleProfileUpdate} showToast={showToast} />;
      default:
        return <DashboardPage tasks={tasks} />;
    }
  };
  
  if (!session) {
      return <AuthPage />;
  }

  return (
    <div className="flex h-screen w-full bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>
      <Sidebar activePage={activePage} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header 
          profile={profile}
          session={session}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          notifications={notifications}
          onMarkNotificationsAsRead={markNotificationsAsRead}
          onToggleAIAssistant={() => setIsAIAssistantOpen(!isAIAssistantOpen)} 
        />
        
         <div className="relative flex-1">
          <main className="h-full overflow-x-hidden overflow-y-auto p-4 sm:p-6 lg:p-8">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500 dark:text-gray-400 animate-pulse">Loading...</p>
              </div>
            ) : renderPage() }
          </main>
          <AnimatePresence>
            {isAIAssistantOpen && (
                <AIAssistant 
                    tasks={tasks} 
                    onSelectTask={handleSelectTask}
                    onDeleteRequest={handleDeleteRequest}
                    onShowAIInsight={handleShowAIInsight}
                />
            )}
          </AnimatePresence>
        </div>
      </div>

      {activePage === 'tasks' && (
        <button
          onClick={() => setIsModalOpen(true)}
          className="fixed bottom-8 right-8 bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-full p-4 shadow-lg hover:scale-110 transition-transform duration-200 z-50"
          aria-label="Add new task"
        >
          <Plus size={24} />
        </button>
      )}

      <AnimatePresence>
        {isModalOpen && <AddTaskModal onClose={() => setIsModalOpen(false)} onAddTask={addTask} />}
      </AnimatePresence>
      <AnimatePresence>
        {isEditModalOpen && selectedTask && (
            <EditTaskModal 
                task={selectedTask}
                onClose={() => setIsEditModalOpen(false)} 
                onUpdateTask={updateTask}
                onDeleteTask={handleDeleteRequest}
            />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {taskToConfirmDelete && (
            <ConfirmationModal
                onClose={() => setTaskToConfirmDelete(null)}
                onConfirm={confirmDeleteTask}
                title="Confirm Deletion"
                message={`Are you sure you want to delete "${taskToConfirmDelete.title}"? This action cannot be undone.`}
            />
        )}
      </AnimatePresence>
       <AnimatePresence>
        {taskForAIInsight && (
            <AIInsightModal
                task={taskForAIInsight}
                onClose={() => setTaskForAIInsight(null)}
            />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;